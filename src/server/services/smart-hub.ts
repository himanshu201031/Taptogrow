import { and, asc, desc, eq, gte, inArray, isNull, ne, or, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  businesses,
  businessLinkClicks,
  businessLinks,
  businessUsage,
  categoryCatalog,
  categoryTags,
  promptTemplates,
  qrCodes,
  qrPageDesigns,
  qrScanEvents,
} from '../../db/schema.ts';
import { isDefaultPageDesign, normalizePageDesign, type PageDesign } from '../../lib/pageDesign.ts';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_PROMPT_KEY_MAP,
  REVIEW_LANGUAGES,
  categoryDisplayName,
  normalizeThemePreset,
  validateBusinessBannerInput,
  validateBusinessLogoInput,
  validateHubLinkUrl,
  type BusinessCategorySlug,
  type HubLinkType,
  type QrCategory,
  type QrStatus,
  type ReviewLanguage,
  type SmartHubThemePreset,
  type TagSentiment,
} from '../../lib/validation/qr.ts';
import { generatePublicCode } from '../security/crypto.ts';
import { persistImage, persistPageDesignImages } from '../storage.ts';
import { hubClickRateLimiter } from '../security/rate-limit.ts';
import { recordAuditLog } from './audit.ts';
import { DomainError } from './qr-codes.ts';
import { getDefaultTemplateForCategory } from './templates.ts';
import type { UserProfile } from './users.ts';

interface SeedTagDef {
  tagKey: string;
  label: string;
  sentiment: TagSentiment;
}

const DEFAULT_CATEGORIES: Array<{
  slug: BusinessCategorySlug;
  name: string;
  description: string;
  tags: SeedTagDef[];
  systemPrompt: string;
}> = [
  {
    slug: 'cafe',
    name: 'Cafe',
    description: 'Coffee shops, bakeries, tea houses, and casual espresso bars.',
    tags: [
      { tagKey: 'great_coffee', label: 'Great coffee', sentiment: 'positive' },
      { tagKey: 'fresh_pastries', label: 'Fresh pastries', sentiment: 'positive' },
      { tagKey: 'cozy_ambiance', label: 'Cozy ambiance', sentiment: 'positive' },
      { tagKey: 'friendly_baristas', label: 'Friendly baristas', sentiment: 'positive' },
      { tagKey: 'fast_wifi', label: 'Good Wi-Fi & seating', sentiment: 'positive' },
      { tagKey: 'decent_value', label: 'Fair pricing', sentiment: 'neutral' },
      { tagKey: 'moderate_wait', label: 'Moderate wait time', sentiment: 'neutral' },
      { tagKey: 'slow_service', label: 'Slow counter service', sentiment: 'negative' },
      { tagKey: 'crowded_seating', label: 'Crowded seating', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a real customer write an authentic Google Review for a cafe.',
      'Rules:',
      '- Never invent menu items, staff names, prices, or experiences not mentioned in the customer inputs.',
      '- Reflect the chosen star rating naturally in tone without exaggerating.',
      '- Keep the draft concise, warm, and natural (2 to 4 sentences).',
      '- If the customer gave no tags, no other detail, and no comments, set status to "needs_more_detail" and ask one short, helpful question.',
      '- Write strictly in the requested output language (English, Hindi in Devanagari, or natural Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'restaurant',
    name: 'Restaurant',
    description: 'Dine-in restaurants, bistros, cloud kitchens, and family dining venues.',
    tags: [
      { tagKey: 'delicious_food', label: 'Delicious food', sentiment: 'positive' },
      { tagKey: 'attentive_staff', label: 'Attentive staff', sentiment: 'positive' },
      { tagKey: 'clean_dining', label: 'Clean dining area', sentiment: 'positive' },
      { tagKey: 'quick_serving', label: 'Prompt serving', sentiment: 'positive' },
      { tagKey: 'great_portions', label: 'Generous portions', sentiment: 'positive' },
      { tagKey: 'standard_wait', label: 'Standard wait time', sentiment: 'neutral' },
      { tagKey: 'average_pricing', label: 'Moderate pricing', sentiment: 'neutral' },
      { tagKey: 'long_wait', label: 'Long wait for food', sentiment: 'negative' },
      { tagKey: 'noisy_room', label: 'Noisy dining room', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a real diner write an authentic Google Review for a restaurant.',
      'Rules:',
      '- Only reference dishes, service quality, or ambiance grounded in the provided tags and comments.',
      '- Match the tone honestly to the 1-5 star rating.',
      '- Keep the draft natural and believable (2 to 4 sentences), never robotic or spammy.',
      '- If no tags or comments are provided, return status "needs_more_detail" with one gentle follow-up question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'hotel',
    name: 'Hotel',
    description: 'Hotels, resorts, homestays, and boutique accommodations.',
    tags: [
      { tagKey: 'spotless_rooms', label: 'Clean & comfortable rooms', sentiment: 'positive' },
      { tagKey: 'helpful_front_desk', label: 'Helpful front desk', sentiment: 'positive' },
      { tagKey: 'smooth_checkin', label: 'Smooth check-in', sentiment: 'positive' },
      { tagKey: 'great_location', label: 'Convenient location', sentiment: 'positive' },
      { tagKey: 'good_breakfast', label: 'Good breakfast', sentiment: 'positive' },
      { tagKey: 'standard_amenities', label: 'Standard amenities', sentiment: 'neutral' },
      { tagKey: 'quiet_stay', label: 'Quiet atmosphere', sentiment: 'neutral' },
      { tagKey: 'checkin_delay', label: 'Check-in delay', sentiment: 'negative' },
      { tagKey: 'maintenance_issue', label: 'Room maintenance issue', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a guest write an honest, clear Google Review for a hotel or stay.',
      'Rules:',
      '- Strictly use facts from the guest rating, tags, and comments—never fabricate room upgrades or amenities.',
      '- Keep the tone grounded in the 1-5 star rating.',
      '- Keep it concise (2 to 4 sentences) and specific to hospitality.',
      '- If no details were entered, return status "needs_more_detail" with a single short question about their stay.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'salon',
    name: 'Salon',
    description: 'Hair studios, spas, grooming lounges, and beauty clinics.',
    tags: [
      { tagKey: 'skilled_stylist', label: 'Skilled stylist', sentiment: 'positive' },
      { tagKey: 'hygienic_studio', label: 'Clean & hygienic studio', sentiment: 'positive' },
      { tagKey: 'on_time_appointment', label: 'On-time appointment', sentiment: 'positive' },
      { tagKey: 'great_consultation', label: 'Listened to preferences', sentiment: 'positive' },
      { tagKey: 'relaxing_vibe', label: 'Relaxing experience', sentiment: 'positive' },
      { tagKey: 'fair_rates', label: 'Fair pricing', sentiment: 'neutral' },
      { tagKey: 'busy_schedule', label: 'Busy schedule', sentiment: 'neutral' },
      { tagKey: 'appointment_delay', label: 'Waited past slot time', sentiment: 'negative' },
      { tagKey: 'rushed_service', label: 'Felt rushed', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a salon or spa client write an authentic Google Review.',
      'Rules:',
      '- Only mention treatments, hygiene, punctuality, or stylist care reflected in the provided inputs.',
      '- Match tone honestly to the star rating without exaggeration.',
      '- Write 2 to 4 natural sentences in the requested language (English, Hindi, or Hinglish).',
      '- If no tags or comments were supplied, return status "needs_more_detail" with one brief follow-up question.',
    ].join('\n'),
  },
  {
    slug: 'retail',
    name: 'Retail',
    description: 'Boutiques, electronics stores, local shops, and showrooms.',
    tags: [
      { tagKey: 'helpful_staff', label: 'Helpful store staff', sentiment: 'positive' },
      { tagKey: 'good_selection', label: 'Great product selection', sentiment: 'positive' },
      { tagKey: 'quality_products', label: 'Good product quality', sentiment: 'positive' },
      { tagKey: 'fast_checkout', label: 'Quick billing & checkout', sentiment: 'positive' },
      { tagKey: 'organized_store', label: 'Clean & organized store', sentiment: 'positive' },
      { tagKey: 'standard_prices', label: 'Reasonable pricing', sentiment: 'neutral' },
      { tagKey: 'billing_queue', label: 'Short billing wait', sentiment: 'neutral' },
      { tagKey: 'out_of_stock', label: 'Item out of stock', sentiment: 'negative' },
      { tagKey: 'slow_billing', label: 'Slow checkout', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a shopper write a concise, genuine Google Review for a retail store.',
      'Rules:',
      '- Only reference store selection, quality, checkout, or staff behavior provided in the inputs.',
      '- Align sentiment cleanly with the chosen 1-5 star rating.',
      '- Keep the draft natural (2 to 4 sentences) in English, Hindi, or Hinglish as requested.',
      '- If no tags or comments exist, return status "needs_more_detail" and ask one quick question.',
    ].join('\n'),
  },
  {
    slug: 'bar',
    name: 'Bar & Pub',
    description: 'Bars, pubs, breweries, cocktail lounges, and nightlife spots.',
    tags: [
      { tagKey: 'great_drinks', label: 'Great drinks & cocktails', sentiment: 'positive' },
      { tagKey: 'lively_music', label: 'Good music & vibe', sentiment: 'positive' },
      { tagKey: 'friendly_bartenders', label: 'Friendly bartenders', sentiment: 'positive' },
      { tagKey: 'good_snacks', label: 'Tasty bar snacks', sentiment: 'positive' },
      { tagKey: 'comfortable_seating', label: 'Comfortable seating', sentiment: 'positive' },
      { tagKey: 'fair_prices', label: 'Fair pricing', sentiment: 'neutral' },
      { tagKey: 'loud_atmosphere', label: 'Lively, loud room', sentiment: 'neutral' },
      { tagKey: 'slow_service', label: 'Slow service at the bar', sentiment: 'negative' },
      { tagKey: 'overcrowded', label: 'Overcrowded on the night', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a guest write an authentic Google Review for a bar or pub.',
      'Rules:',
      '- Never invent drinks, events, staff names, or prices the guest did not mention.',
      '- Match the tone honestly to the selected 1-5 star rating.',
      '- Keep the draft lively but natural (2 to 4 sentences).',
      '- If the guest gave no tags or comments, return status "needs_more_detail" with one short question.',
      '- Write strictly in the requested output language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'bakery',
    name: 'Bakery & Dessert',
    description: 'Bakeries, patisseries, dessert parlours, and cake studios.',
    tags: [
      { tagKey: 'fresh_bakes', label: 'Fresh bakes daily', sentiment: 'positive' },
      { tagKey: 'delicious_cakes', label: 'Delicious cakes & desserts', sentiment: 'positive' },
      { tagKey: 'friendly_staff', label: 'Warm, friendly staff', sentiment: 'positive' },
      { tagKey: 'clean_counter', label: 'Clean & tidy counter', sentiment: 'positive' },
      { tagKey: 'good_packaging', label: 'Careful packaging', sentiment: 'positive' },
      { tagKey: 'reasonable_prices', label: 'Reasonable prices', sentiment: 'neutral' },
      { tagKey: 'limited_selection', label: 'Small selection by evening', sentiment: 'neutral' },
      { tagKey: 'sold_out_early', label: 'Favourites sold out early', sentiment: 'negative' },
      { tagKey: 'slow_queue', label: 'Slow billing queue', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a customer write a genuine Google Review for a bakery or dessert shop.',
      'Rules:',
      '- Only reference bakes, service, or packaging grounded in the provided inputs.',
      '- Keep the tone consistent with the 1-5 star rating, without exaggeration.',
      '- Write 2 to 4 natural sentences in the requested language (English, Hindi, or Hinglish).',
      '- If no tags or comments were supplied, return status "needs_more_detail" with one brief question.',
    ].join('\n'),
  },
  {
    slug: 'gym',
    name: 'Gym & Fitness',
    description: 'Gyms, fitness studios, CrossFit boxes, and personal training centres.',
    tags: [
      { tagKey: 'good_equipment', label: 'Well-maintained equipment', sentiment: 'positive' },
      { tagKey: 'knowledgeable_trainers', label: 'Knowledgeable trainers', sentiment: 'positive' },
      { tagKey: 'clean_facility', label: 'Clean & hygienic facility', sentiment: 'positive' },
      { tagKey: 'never_crowded', label: 'Sessions never felt crowded', sentiment: 'positive' },
      { tagKey: 'motivating_energy', label: 'Motivating atmosphere', sentiment: 'positive' },
      { tagKey: 'flexible_timings', label: 'Flexible opening hours', sentiment: 'neutral' },
      { tagKey: 'busy_peak_hours', label: 'Busy at peak hours', sentiment: 'neutral' },
      { tagKey: 'pushy_upsell', label: 'Pushy membership upsell', sentiment: 'negative' },
      { tagKey: 'broken_machines', label: 'Some machines out of service', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a member write an honest Google Review for a gym or fitness studio.',
      'Rules:',
      '- Never invent classes, trainers, equipment, or prices the member did not mention.',
      '- Keep the tone grounded in the selected star rating and details.',
      '- Write 2 to 4 concise, natural sentences in the requested language (English, Hindi, or Hinglish).',
      '- If no tags or comments exist, return status "needs_more_detail" with one quick question.',
    ].join('\n'),
  },
  {
    slug: 'clinic',
    name: 'Clinic & Healthcare',
    description: 'Clinics, dental practices, diagnostic labs, and healthcare centres.',
    tags: [
      { tagKey: 'caring_doctor', label: 'Caring, attentive doctor', sentiment: 'positive' },
      { tagKey: 'clear_explanation', label: 'Clear explanation of treatment', sentiment: 'positive' },
      { tagKey: 'clean_premises', label: 'Clean & hygienic premises', sentiment: 'positive' },
      { tagKey: 'short_wait', label: 'Short waiting time', sentiment: 'positive' },
      { tagKey: 'helpful_staff', label: 'Helpful front-desk staff', sentiment: 'positive' },
      { tagKey: 'fair_fees', label: 'Reasonable consultation fees', sentiment: 'neutral' },
      { tagKey: 'long_wait', label: 'Long wait to be seen', sentiment: 'negative' },
      { tagKey: 'rushed_visit', label: 'Visit felt rushed', sentiment: 'negative' },
      { tagKey: 'billing_confusion', label: 'Unclear billing', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a patient write a respectful, honest Google Review for a clinic or healthcare provider.',
      'Rules:',
      '- Never fabricate diagnoses, treatments, doctor names, or outcomes.',
      '- Do not include private medical details beyond what the patient chose to share.',
      '- Keep the tone consistent with the 1-5 star rating and 2 to 4 sentences long.',
      '- If no tags or comments exist, return status "needs_more_detail" with one gentle question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'pharmacy',
    name: 'Pharmacy',
    description: 'Pharmacies, medical stores, and chemists.',
    tags: [
      { tagKey: 'well_stocked', label: 'Medicines usually in stock', sentiment: 'positive' },
      { tagKey: 'knowledgeable_pharmacist', label: 'Helpful pharmacist', sentiment: 'positive' },
      { tagKey: 'quick_service', label: 'Quick service', sentiment: 'positive' },
      { tagKey: 'clear_instructions', label: 'Clear dosage instructions', sentiment: 'positive' },
      { tagKey: 'genuine_medicines', label: 'Genuine, sealed medicines', sentiment: 'positive' },
      { tagKey: 'standard_prices', label: 'Standard pricing', sentiment: 'neutral' },
      { tagKey: 'home_delivery', label: 'Offers home delivery', sentiment: 'neutral' },
      { tagKey: 'out_of_stock', label: 'Item out of stock', sentiment: 'negative' },
      { tagKey: 'long_queue', label: 'Long billing queue', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a customer write a short, honest Google Review for a pharmacy.',
      'Rules:',
      '- Only reference stock, service, pricing, or advice reflected in the inputs.',
      '- Do not invent medicines, prescriptions, or health claims.',
      '- Match the tone to the 1-5 star rating in 2 to 4 natural sentences.',
      '- If no tags or comments exist, return status "needs_more_detail" with one quick question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'spa',
    name: 'Spa & Wellness',
    description: 'Spas, massage studios, wellness centres, and relaxation retreats.',
    tags: [
      { tagKey: 'relaxing_treatment', label: 'Relaxing treatment', sentiment: 'positive' },
      { tagKey: 'skilled_therapist', label: 'Skilled therapist', sentiment: 'positive' },
      { tagKey: 'peaceful_ambience', label: 'Peaceful ambience', sentiment: 'positive' },
      { tagKey: 'spotless_rooms', label: 'Spotless treatment rooms', sentiment: 'positive' },
      { tagKey: 'on_time', label: 'Started on time', sentiment: 'positive' },
      { tagKey: 'fair_pricing', label: 'Fair pricing', sentiment: 'neutral' },
      { tagKey: 'hard_sell', label: 'Pushy package upselling', sentiment: 'negative' },
      { tagKey: 'rushed_session', label: 'Session felt rushed', sentiment: 'negative' },
      { tagKey: 'noisy_room', label: 'Noise near the treatment room', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a client write a calm, authentic Google Review for a spa or wellness centre.',
      'Rules:',
      '- Stay grounded in the treatments, ambience, and service the client mentioned.',
      '- Never invent therapists, packages, or prices.',
      '- Keep it 2 to 4 natural sentences, consistent with the 1-5 star rating.',
      '- If no tags or comments were provided, return status "needs_more_detail" with one question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'coworking',
    name: 'Coworking Space',
    description: 'Coworking spaces, shared offices, and meeting-room rentals.',
    tags: [
      { tagKey: 'fast_wifi', label: 'Reliable high-speed Wi-Fi', sentiment: 'positive' },
      { tagKey: 'quiet_focus_zone', label: 'Quiet focus areas', sentiment: 'positive' },
      { tagKey: 'comfortable_seating', label: 'Comfortable ergonomic seating', sentiment: 'positive' },
      { tagKey: 'meeting_rooms', label: 'Well-equipped meeting rooms', sentiment: 'positive' },
      { tagKey: 'helpful_community', label: 'Helpful community team', sentiment: 'positive' },
      { tagKey: 'flexible_plans', label: 'Flexible day passes', sentiment: 'neutral' },
      { tagKey: 'limited_phone_booths', label: 'Few phone booths', sentiment: 'negative' },
      { tagKey: 'noisy_floor', label: 'Noisy open floor', sentiment: 'negative' },
      { tagKey: 'slow_support', label: 'Slow support response', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a member write an honest Google Review for a coworking space.',
      'Rules:',
      '- Reference only the amenities, comfort, and service the member described.',
      '- Do not invent plans, prices, or facilities.',
      '- Keep the tone aligned with the 1-5 star rating in 2 to 4 sentences.',
      '- If no tags or comments exist, return status "needs_more_detail" with one brief question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'automotive',
    name: 'Auto Service',
    description: 'Service centres, garages, detailers, and tyre shops.',
    tags: [
      { tagKey: 'honest_diagnosis', label: 'Honest diagnosis', sentiment: 'positive' },
      { tagKey: 'quality_work', label: 'Quality workmanship', sentiment: 'positive' },
      { tagKey: 'fair_estimate', label: 'Fair, upfront estimate', sentiment: 'positive' },
      { tagKey: 'on_time_delivery', label: 'Vehicle ready on time', sentiment: 'positive' },
      { tagKey: 'clean_car', label: 'Returned clean', sentiment: 'positive' },
      { tagKey: 'standard_parts', label: 'Genuine spare parts', sentiment: 'neutral' },
      { tagKey: 'delayed_delivery', label: 'Delivery delayed', sentiment: 'negative' },
      { tagKey: 'surprise_charges', label: 'Unexpected extra charges', sentiment: 'negative' },
      { tagKey: 'repeat_problem', label: 'Issue came back', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a customer write a factual Google Review for an auto service centre.',
      'Rules:',
      '- Only reference work, timing, pricing, or communication described in the inputs.',
      '- Do not invent repairs, parts, or costs.',
      '- Keep the tone honest and consistent with the 1-5 star rating, 2 to 4 sentences.',
      '- If no tags or comments were supplied, return status "needs_more_detail" with one question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'education',
    name: 'Coaching & Education',
    description: 'Tuition centres, coaching institutes, and skill-learning academies.',
    tags: [
      { tagKey: 'excellent_teachers', label: 'Excellent teachers', sentiment: 'positive' },
      { tagKey: 'clear_lessons', label: 'Clear, well-structured lessons', sentiment: 'positive' },
      { tagKey: 'doubt_support', label: 'Good doubt-clearing support', sentiment: 'positive' },
      { tagKey: 'study_material', label: 'Helpful study material', sentiment: 'positive' },
      { tagKey: 'supportive_staff', label: 'Supportive staff', sentiment: 'positive' },
      { tagKey: 'batch_size', label: 'Comfortable batch size', sentiment: 'neutral' },
      { tagKey: 'fast_pace', label: 'Fast-paced classes', sentiment: 'negative' },
      { tagKey: 'poor_communication', label: 'Unclear schedule updates', sentiment: 'negative' },
      { tagKey: 'crowded_class', label: 'Overcrowded classroom', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a student or parent write an honest Google Review for a coaching or education centre.',
      'Rules:',
      '- Only mention teaching quality, support, schedule, or material the reviewer described.',
      '- Do not invent results, ranks, or fees.',
      '- Keep it 2 to 4 natural sentences, consistent with the 1-5 star rating.',
      '- If no tags or comments exist, return status "needs_more_detail" with one gentle question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'pet_care',
    name: 'Pet Care',
    description: 'Veterinary clinics, pet grooming salons, boarding, and pet stores.',
    tags: [
      { tagKey: 'gentle_handling', label: 'Gentle with pets', sentiment: 'positive' },
      { tagKey: 'knowledgeable_vet', label: 'Knowledgeable vet', sentiment: 'positive' },
      { tagKey: 'clean_facility', label: 'Clean facility', sentiment: 'positive' },
      { tagKey: 'clear_advice', label: 'Clear care advice', sentiment: 'positive' },
      { tagKey: 'good_grooming', label: 'Great grooming finish', sentiment: 'positive' },
      { tagKey: 'fair_pricing', label: 'Fair pricing', sentiment: 'neutral' },
      { tagKey: 'long_wait', label: 'Long wait with pet', sentiment: 'negative' },
      { tagKey: 'anxious_pets', label: 'Pet seemed stressed', sentiment: 'negative' },
      { tagKey: 'poor_followup', label: 'Slow follow-up on reports', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a pet parent write a warm, honest Google Review for a pet care business.',
      'Rules:',
      '- Stay grounded in the visit, grooming, or care the reviewer mentioned.',
      '- Never invent treatments, staff names, or prices.',
      '- Keep it 2 to 4 natural sentences, consistent with the 1-5 star rating.',
      '- If no tags or comments were provided, return status "needs_more_detail" with one question.',
      '- Output strictly in the selected language (English, Hindi, or Hinglish).',
    ].join('\n'),
  },
  {
    slug: 'other',
    name: 'General Business',
    description: 'Clinics, studios, agencies, fitness centers, and local service providers.',
    tags: [
      { tagKey: 'professional_team', label: 'Professional team', sentiment: 'positive' },
      { tagKey: 'clear_communication', label: 'Clear communication', sentiment: 'positive' },
      { tagKey: 'timely_service', label: 'Timely service', sentiment: 'positive' },
      { tagKey: 'clean_space', label: 'Clean & welcoming space', sentiment: 'positive' },
      { tagKey: 'smooth_experience', label: 'Smooth overall experience', sentiment: 'positive' },
      { tagKey: 'fair_pricing', label: 'Transparent pricing', sentiment: 'neutral' },
      { tagKey: 'standard_turnaround', label: 'Standard turnaround', sentiment: 'neutral' },
      { tagKey: 'communication_delay', label: 'Slow follow-up', sentiment: 'negative' },
      { tagKey: 'service_delay', label: 'Service took longer than expected', sentiment: 'negative' },
    ],
    systemPrompt: [
      'You are helping a customer write an honest, clear Google Review for a local business.',
      'Rules:',
      '- Only mention details reflected in the selected tags, other note, or user comments.',
      '- Match the tone fairly to the 1-5 star rating.',
      '- Keep the draft concise (2 to 4 sentences) and natural in English, Hindi, or Hinglish as specified.',
      '- If no tags or comments exist, return status "needs_more_detail" with one brief follow-up question.',
    ].join('\n'),
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureCatalogSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      // One statement per table: the database is a network round trip away, so seeding row by row
      // (about 70 queries) used to stall the first request after every server start for several seconds.
      await db
        .insert(categoryCatalog)
        .values(
          DEFAULT_CATEGORIES.map((catDef) => ({
            slug: catDef.slug,
            name: catDef.name,
            description: catDef.description,
            isActive: true,
          }))
        )
        .onConflictDoNothing({ target: categoryCatalog.slug });

      const catRows = await db
        .select({ id: categoryCatalog.id, slug: categoryCatalog.slug })
        .from(categoryCatalog)
        .where(
          inArray(
            categoryCatalog.slug,
            DEFAULT_CATEGORIES.map((catDef) => catDef.slug)
          )
        );
      const categoryIdBySlug = new Map(catRows.map((row) => [row.slug, row.id]));

      const tagRows = DEFAULT_CATEGORIES.flatMap((catDef) => {
        const categoryId = categoryIdBySlug.get(catDef.slug);
        return categoryId === undefined
          ? []
          : catDef.tags.map((tagDef) => ({
              categoryId,
              tagKey: tagDef.tagKey,
              label: tagDef.label,
              sentiment: tagDef.sentiment,
              isCore: true,
              isActive: true,
              version: 1,
            }));
      });

      await Promise.all([
        tagRows.length > 0
          ? db
              .insert(categoryTags)
              .values(tagRows)
              .onConflictDoNothing({
                target: [categoryTags.categoryId, categoryTags.tagKey, categoryTags.version],
              })
          : null,
        db
          .insert(promptTemplates)
          .values(
            DEFAULT_CATEGORIES.map((catDef) => ({
              categorySlug: catDef.slug,
              templateKey: CATEGORY_PROMPT_KEY_MAP[catDef.slug],
              version: 1,
              systemPrompt: catDef.systemPrompt,
              isActive: true,
              createdByUid: 'system-seed',
            }))
          )
          .onConflictDoNothing({
            target: [promptTemplates.templateKey, promptTemplates.version],
          }),
      ]);
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();
  return seedPromise;
}

export function getCurrentPeriodKey(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// Links belong either to the whole shop (qrCodeId null) or to one box of that shop.
function linkScope(businessId: number, qrCodeId: number | null) {
  return and(
    eq(businessLinks.businessId, businessId),
    qrCodeId === null ? isNull(businessLinks.qrCodeId) : eq(businessLinks.qrCodeId, qrCodeId)
  );
}

export interface HubLinkInput {
  linkType: HubLinkType;
  label: string;
  description?: string | null;
  destinationUrl: string;
  displayOrder: number;
  isEnabled: boolean;
}

export async function listCategoriesWithTags(includeInactive = false) {
  await ensureCatalogSeeded();
  const categories = await db.select().from(categoryCatalog).orderBy(asc(categoryCatalog.id));
  const tags = includeInactive
    ? await db.select().from(categoryTags).orderBy(asc(categoryTags.id))
    : await db
        .select()
        .from(categoryTags)
        .where(eq(categoryTags.isActive, true))
        .orderBy(asc(categoryTags.id));

  return categories.map((cat) => ({
    ...cat,
    tags: tags.filter((t) => t.categoryId === cat.id),
  }));
}

export async function upsertCategoryAdmin(
  admin: UserProfile,
  input: {
    slug: BusinessCategorySlug;
    name: string;
    description: string;
    isActive: boolean;
  }
) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can manage categories.', 403);
  }
  await ensureCatalogSeeded();

  const existing = await db
    .select()
    .from(categoryCatalog)
    .where(eq(categoryCatalog.slug, input.slug))
    .limit(1);

  if (existing[0]) {
    const [updated] = await db
      .update(categoryCatalog)
      .set({
        name: input.name,
        description: input.description,
        isActive: input.isActive,
        updatedAt: new Date(),
      })
      .where(eq(categoryCatalog.id, existing[0].id))
      .returning();

    await recordAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'category.update',
      targetType: 'category',
      targetId: updated.slug,
      metadata: { isActive: updated.isActive },
    });
    return updated;
  }

  const [created] = await db.insert(categoryCatalog).values(input).returning();
  return created;
}

export async function createCategoryTagAdmin(
  admin: UserProfile,
  input: {
    categoryId: number;
    tagKey: string;
    label: string;
    sentiment: TagSentiment;
    isCore: boolean;
    isActive: boolean;
  }
) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can create experience tags.', 403);
  }
  await ensureCatalogSeeded();

  const cat = await db
    .select()
    .from(categoryCatalog)
    .where(eq(categoryCatalog.id, input.categoryId))
    .limit(1);
  if (!cat[0]) {
    throw new DomainError('Category not found.', 404);
  }

  const existingVersions = await db
    .select({ version: categoryTags.version })
    .from(categoryTags)
    .where(
      and(eq(categoryTags.categoryId, input.categoryId), eq(categoryTags.tagKey, input.tagKey))
    )
    .orderBy(desc(categoryTags.version))
    .limit(1);

  const nextVersion = (existingVersions[0]?.version ?? 0) + 1;

  const [created] = await db
    .insert(categoryTags)
    .values({
      categoryId: input.categoryId,
      tagKey: input.tagKey,
      label: input.label,
      sentiment: input.sentiment,
      isCore: input.isCore,
      isActive: input.isActive,
      version: nextVersion,
    })
    .returning();

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'category_tag.create',
    targetType: 'category_tag',
    targetId: String(created.id),
    metadata: { categoryId: input.categoryId, tagKey: input.tagKey, version: nextVersion },
  });

  return created;
}

export async function updateCategoryTagAdmin(
  admin: UserProfile,
  tagId: number,
  input: {
    label?: string;
    sentiment?: TagSentiment;
    isCore?: boolean;
    isActive?: boolean;
  }
) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can update experience tags.', 403);
  }
  const existing = await db
    .select()
    .from(categoryTags)
    .where(eq(categoryTags.id, tagId))
    .limit(1);
  if (!existing[0]) {
    throw new DomainError('Experience tag not found.', 404);
  }

  const [updated] = await db
    .update(categoryTags)
    .set({
      label: input.label ?? existing[0].label,
      sentiment: input.sentiment ?? existing[0].sentiment,
      isCore: input.isCore ?? existing[0].isCore,
      isActive: input.isActive ?? existing[0].isActive,
    })
    .where(eq(categoryTags.id, tagId))
    .returning();

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'category_tag.update',
    targetType: 'category_tag',
    targetId: String(updated.id),
    metadata: { isActive: updated.isActive, label: updated.label },
  });

  return updated;
}

export async function getBusinessUsageSummary(businessId: number, monthlyAiQuota: number) {
  const periodKey = getCurrentPeriodKey();
  const [usage] = await db
    .select()
    .from(businessUsage)
    .where(and(eq(businessUsage.businessId, businessId), eq(businessUsage.periodKey, periodKey)))
    .limit(1);

  const used = usage?.generationCount ?? 0;
  return {
    periodKey,
    used,
    limit: monthlyAiQuota,
    remaining: Math.max(0, monthlyAiQuota - used),
  };
}

export async function getBusinessForOwner(ownerUid: string) {
  await ensureCatalogSeeded();
  const [business] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.ownerUid, ownerUid))
    .orderBy(asc(businesses.id))
    .limit(1);

  if (!business) {
    return null;
  }

  const [links, ownedQrs, usage] = await Promise.all([
    db
      .select()
      .from(businessLinks)
      .where(linkScope(business.id, null))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id)),
    db
      .select()
      .from(qrCodes)
      .where(eq(qrCodes.ownerUid, ownerUid))
      .orderBy(desc(qrCodes.createdAt))
      .limit(100),
    getBusinessUsageSummary(business.id, business.monthlyAiQuota),
  ]);

  return {
    business: { ...business, themePreset: normalizeThemePreset(business.themePreset) },
    links,
    usage,
    qrCodes: ownedQrs,
  };
}

async function normalizeLogoUrl(raw?: string | null): Promise<string | null> {
  const check = validateBusinessLogoInput(raw);
  if (!check.valid) {
    throw new DomainError(check.error ?? 'Invalid business logo.', 400);
  }
  return check.normalizedUrl ? persistImage(check.normalizedUrl, 'logos') : null;
}

async function normalizeBannerUrl(raw?: string | null): Promise<string | null> {
  const check = validateBusinessBannerInput(raw);
  if (!check.valid) {
    throw new DomainError(check.error ?? 'Invalid business banner.', 400);
  }
  return check.normalizedUrl ? persistImage(check.normalizedUrl, 'banners') : null;
}

// A custom category name only applies to the "other" bucket; switching away clears it.
function normalizeCategoryCustomName(
  raw: string | null | undefined,
  slug: BusinessCategorySlug
): string | null {
  if (slug !== 'other') return null;
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, 60);
}

export async function upsertBusinessForOwner(
  actor: UserProfile,
  input: {
    name: string;
    categorySlug: BusinessCategorySlug;
    categoryCustomName?: string | null;
    branchName?: string | null;
    publicAddress?: string | null;
    openingHours?: string | null;
    contactPhone?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    bannerUrl?: string | null;
    themePreset?: SmartHubThemePreset;
    isPublished?: boolean;
    preferredLanguages?: ReviewLanguage[];
  }
) {
  await ensureCatalogSeeded();
  const [safeLogoUrl, safeBannerUrl] = await Promise.all([
    normalizeLogoUrl(input.logoUrl),
    normalizeBannerUrl(input.bannerUrl),
  ]);
  const preferredLanguages =
    input.preferredLanguages && input.preferredLanguages.length > 0
      ? input.preferredLanguages
      : ([...REVIEW_LANGUAGES] as ReviewLanguage[]);

  const [existing] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.ownerUid, actor.uid))
    .orderBy(asc(businesses.id))
    .limit(1);

  if (existing) {
    const categoryCustomName = normalizeCategoryCustomName(
      input.categoryCustomName !== undefined ? input.categoryCustomName : existing.categoryCustomName,
      input.categorySlug
    );
    const [updated] = await db
      .update(businesses)
      .set({
        name: input.name,
        categorySlug: input.categorySlug,
        categoryCustomName,
        branchName: input.branchName !== undefined ? input.branchName : existing.branchName,
        publicAddress: input.publicAddress !== undefined ? input.publicAddress : existing.publicAddress,
        openingHours: input.openingHours !== undefined ? input.openingHours : existing.openingHours,
        contactPhone: input.contactPhone !== undefined ? input.contactPhone : existing.contactPhone,
        description: input.description !== undefined ? input.description : existing.description,
        logoUrl: input.logoUrl !== undefined ? safeLogoUrl : existing.logoUrl,
        bannerUrl: input.bannerUrl !== undefined ? safeBannerUrl : existing.bannerUrl,
        themePreset: input.themePreset ?? normalizeThemePreset(existing.themePreset),
        isPublished: input.isPublished !== undefined ? input.isPublished : existing.isPublished,
        preferredLanguages,
        updatedAt: new Date(),
      })
      .where(eq(businesses.id, existing.id))
      .returning();

    await recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'business.update',
      targetType: 'business',
      targetId: String(updated.id),
      metadata: {
        categorySlug: updated.categorySlug,
        name: updated.name,
        isPublished: updated.isPublished,
      },
    });

    return updated;
  }

  const [created] = await db
    .insert(businesses)
    .values({
      ownerUid: actor.uid,
      name: input.name,
      categorySlug: input.categorySlug,
      categoryCustomName: normalizeCategoryCustomName(input.categoryCustomName, input.categorySlug),
      branchName: input.branchName ?? null,
      publicAddress: input.publicAddress ?? null,
      openingHours: input.openingHours ?? null,
      contactPhone: input.contactPhone ?? null,
      description: input.description ?? null,
      logoUrl: safeLogoUrl,
      bannerUrl: safeBannerUrl,
      themePreset: input.themePreset ?? 'black',
      isPublished: input.isPublished ?? true,
      preferredLanguages,
      monthlyAiQuota: 250,
    })
    .returning();

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'business.create',
    targetType: 'business',
    targetId: String(created.id),
    metadata: { categorySlug: created.categorySlug, name: created.name },
  });

  return created;
}

export async function listAllBusinessesAdmin() {
  await ensureCatalogSeeded();
  const allBusinesses = await db.select().from(businesses).orderBy(desc(businesses.createdAt));
  if (allBusinesses.length === 0) return [];

  const ids = allBusinesses.map((b) => b.id);
  const periodKey = getCurrentPeriodKey();

  const [allLinks, linkedQrs, usages] = await Promise.all([
    db
      .select()
      .from(businessLinks)
      .where(and(inArray(businessLinks.businessId, ids), isNull(businessLinks.qrCodeId)))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id)),
    db
      .select({
        id: qrCodes.id,
        businessId: qrCodes.businessId,
        publicCode: qrCodes.publicCode,
        status: qrCodes.status,
      })
      .from(qrCodes)
      .where(inArray(qrCodes.businessId, ids)),
    db
      .select()
      .from(businessUsage)
      .where(and(inArray(businessUsage.businessId, ids), eq(businessUsage.periodKey, periodKey))),
  ]);

  return allBusinesses.map((biz) => {
    const usageRow = usages.find((u) => u.businessId === biz.id);
    const used = usageRow?.generationCount ?? 0;
    return {
      ...biz,
      themePreset: normalizeThemePreset(biz.themePreset),
      links: allLinks.filter((l) => l.businessId === biz.id),
      qrCodes: linkedQrs.filter((q) => q.businessId === biz.id),
      usage: {
        periodKey,
        used,
        limit: biz.monthlyAiQuota,
        remaining: Math.max(0, biz.monthlyAiQuota - used),
      },
    };
  });
}

export async function adminCreateOrUpdateBusiness(
  admin: UserProfile,
  businessId: number | null,
  input: {
    name?: string;
    categorySlug?: BusinessCategorySlug;
    categoryCustomName?: string | null;
    branchName?: string | null;
    publicAddress?: string | null;
    openingHours?: string | null;
    contactPhone?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    bannerUrl?: string | null;
    themePreset?: SmartHubThemePreset;
    isPublished?: boolean;
    isActive?: boolean;
    preferredLanguages?: ReviewLanguage[];
    monthlyAiQuota?: number;
    ownerUid?: string;
  }
) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can manage tenant businesses.', 403);
  }
  await ensureCatalogSeeded();
  const [safeLogoUrl, safeBannerUrl] = await Promise.all([
    normalizeLogoUrl(input.logoUrl),
    normalizeBannerUrl(input.bannerUrl),
  ]);

  if (businessId !== null) {
    const [existing] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, businessId))
      .limit(1);
    if (!existing) {
      throw new DomainError('Business not found.', 404);
    }

    const nextCategorySlug = (input.categorySlug ?? existing.categorySlug) as BusinessCategorySlug;
    const [updated] = await db
      .update(businesses)
      .set({
        name: input.name ?? existing.name,
        categorySlug: input.categorySlug ?? existing.categorySlug,
        categoryCustomName: normalizeCategoryCustomName(
          input.categoryCustomName !== undefined ? input.categoryCustomName : existing.categoryCustomName,
          nextCategorySlug
        ),
        branchName: input.branchName !== undefined ? input.branchName : existing.branchName,
        publicAddress: input.publicAddress !== undefined ? input.publicAddress : existing.publicAddress,
        openingHours: input.openingHours !== undefined ? input.openingHours : existing.openingHours,
        contactPhone: input.contactPhone !== undefined ? input.contactPhone : existing.contactPhone,
        description: input.description !== undefined ? input.description : existing.description,
        logoUrl: input.logoUrl !== undefined ? safeLogoUrl : existing.logoUrl,
        bannerUrl: input.bannerUrl !== undefined ? safeBannerUrl : existing.bannerUrl,
        themePreset: input.themePreset ?? normalizeThemePreset(existing.themePreset),
        isPublished: input.isPublished !== undefined ? input.isPublished : existing.isPublished,
        isActive: input.isActive !== undefined ? input.isActive : existing.isActive,
        preferredLanguages: input.preferredLanguages ?? existing.preferredLanguages,
        monthlyAiQuota: input.monthlyAiQuota ?? existing.monthlyAiQuota,
        ownerUid: input.ownerUid ?? existing.ownerUid,
        updatedAt: new Date(),
      })
      .where(eq(businesses.id, businessId))
      .returning();

    await recordAuditLog({
      actorUid: admin.uid,
      actorEmail: admin.email,
      action: 'admin.business_update',
      targetType: 'business',
      targetId: String(updated.id),
      metadata: {
        categorySlug: updated.categorySlug,
        monthlyAiQuota: updated.monthlyAiQuota,
        isPublished: updated.isPublished,
        isActive: updated.isActive,
        themePreset: updated.themePreset,
      },
    });
    return updated;
  }

  if (!input.name || !input.categorySlug) {
    throw new DomainError('Business name and category are required.', 400);
  }

  const [created] = await db
    .insert(businesses)
    .values({
      ownerUid: input.ownerUid || admin.uid,
      name: input.name,
      categorySlug: input.categorySlug,
      categoryCustomName: normalizeCategoryCustomName(input.categoryCustomName, input.categorySlug),
      branchName: input.branchName ?? null,
      publicAddress: input.publicAddress ?? null,
      openingHours: input.openingHours ?? null,
      contactPhone: input.contactPhone ?? null,
      description: input.description ?? null,
      logoUrl: safeLogoUrl,
      bannerUrl: safeBannerUrl,
      themePreset: input.themePreset ?? 'black',
      isPublished: input.isPublished ?? true,
      isActive: input.isActive ?? true,
      preferredLanguages: input.preferredLanguages ?? [...REVIEW_LANGUAGES],
      monthlyAiQuota: input.monthlyAiQuota ?? 250,
    })
    .returning();

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'admin.business_create',
    targetType: 'business',
    targetId: String(created.id),
    metadata: { categorySlug: created.categorySlug, name: created.name },
  });

  return created;
}

// Removes a shop and its page. Its printed boxes keep their permanent links and go back to
// unassigned stock so they can be linked to another shop. The owner's login is kept.
export async function deleteBusinessAdmin(admin: UserProfile, businessId: number) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can delete businesses.', 403);
  }
  const [biz] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!biz) {
    throw new DomainError('Business not found.', 404);
  }

  const releasedBoxes = await db.transaction(async (tx) => {
    const boxes = await tx
      .update(qrCodes)
      .set({
        businessId: null,
        ownerUid: null,
        businessName: null,
        status: sql`case when ${qrCodes.status} = 'active' then 'unconfigured' else ${qrCodes.status} end`,
        configuredByUid: null,
        configuredAt: null,
        updatedAt: new Date(),
      })
      .where(eq(qrCodes.businessId, businessId))
      .returning({ id: qrCodes.id });
    await tx.delete(businesses).where(eq(businesses.id, businessId));
    return boxes.length;
  });

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'admin.business_delete',
    targetType: 'business',
    targetId: String(businessId),
    metadata: { name: biz.name, ownerUid: biz.ownerUid, releasedBoxes },
  });

  return { deleted: true, id: businessId, releasedBoxes };
}

export async function getBusinessAdminDetail(admin: UserProfile, businessId: number) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can access full business Smart Hub details.', 403);
  }
  await ensureCatalogSeeded();
  const [biz] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!biz) {
    throw new DomainError('Business not found.', 404);
  }

  const [links, linkedQrs, usage] = await Promise.all([
    db
      .select()
      .from(businessLinks)
      .where(linkScope(businessId, null))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id)),
    db
      .select()
      .from(qrCodes)
      .where(eq(qrCodes.businessId, businessId))
      .orderBy(desc(qrCodes.createdAt)),
    getBusinessUsageSummary(businessId, biz.monthlyAiQuota),
  ]);

  return {
    business: { ...biz, themePreset: normalizeThemePreset(biz.themePreset) },
    links,
    qrCodes: linkedQrs,
    usage,
  };
}

export async function replaceBusinessLinksAdmin(
  admin: UserProfile,
  businessId: number,
  links: HubLinkInput[]
) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can modify Smart Hub destination links.', 403);
  }
  const [biz] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!biz) {
    throw new DomainError('Business not found.', 404);
  }

  const normalizedLinks = links.map((link, idx) => {
    const check = validateHubLinkUrl(link.linkType, link.destinationUrl);
    if (!check.valid || !check.normalizedUrl) {
      throw new DomainError(`Link "${link.label}": ${check.error ?? 'Invalid URL.'}`, 400);
    }
    return {
      businessId,
      linkType: link.linkType,
      label: link.label.trim(),
      description: link.description?.trim() || null,
      destinationUrl: check.normalizedUrl,
      displayOrder: link.displayOrder ?? idx,
      isEnabled: link.isEnabled,
    };
  });

  const saved = await db.transaction(async (tx) => {
    await tx.delete(businessLinks).where(linkScope(businessId, null));
    const inserted =
      normalizedLinks.length === 0
        ? []
        : await tx.insert(businessLinks).values(normalizedLinks).returning();
    await tx
      .update(businesses)
      .set({ updatedAt: new Date() })
      .where(eq(businesses.id, businessId));
    return inserted;
  });

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'admin.business_links_replace',
    targetType: 'business',
    targetId: String(businessId),
    metadata: { linkCount: saved.length },
  });

  return saved;
}

// The links on a shop page are edited by the shop's owner, or by an admin on their behalf.
async function assertCanEditShopLinks(actor: UserProfile, businessId: number): Promise<void> {
  const [biz] = await db
    .select({ ownerUid: businesses.ownerUid })
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .limit(1);
  if (!biz || (actor.role !== 'admin' && biz.ownerUid !== actor.uid)) {
    throw new DomainError('Business not found.', 404);
  }
}

// The shop a signed-in owner manages from the dashboard.
export async function getOwnedBusinessId(ownerUid: string): Promise<number> {
  const [biz] = await db
    .select({ id: businesses.id })
    .from(businesses)
    .where(eq(businesses.ownerUid, ownerUid))
    .orderBy(asc(businesses.id))
    .limit(1);
  if (!biz) {
    throw new DomainError('Save your shop profile before adding links.', 400);
  }
  return biz.id;
}

export async function createBusinessLinkAdmin(
  admin: UserProfile,
  businessId: number,
  input: HubLinkInput,
  qrCodeId: number | null = null
) {
  await assertCanEditShopLinks(admin, businessId);
  const check = validateHubLinkUrl(input.linkType, input.destinationUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new DomainError(check.error ?? 'Invalid destination URL.', 400);
  }

  const existing = await db
    .select({ displayOrder: businessLinks.displayOrder })
    .from(businessLinks)
    .where(linkScope(businessId, qrCodeId))
    .orderBy(desc(businessLinks.displayOrder))
    .limit(1);

  const nextOrder =
    input.displayOrder !== undefined && input.displayOrder > 0
      ? input.displayOrder
      : (existing[0]?.displayOrder ?? -1) + 1;

  const [created] = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(businessLinks)
      .values({
        businessId,
        qrCodeId,
        linkType: input.linkType,
        label: input.label.trim(),
        description: input.description?.trim() || null,
        destinationUrl: check.normalizedUrl!,
        displayOrder: nextOrder,
        isEnabled: input.isEnabled ?? true,
      })
      .returning();
    await tx
      .update(businesses)
      .set({ updatedAt: new Date() })
      .where(eq(businesses.id, businessId));
    return inserted;
  });

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'business_link.create',
    targetType: 'business_link',
    targetId: String(created.id),
    metadata: { businessId, linkType: created.linkType, label: created.label },
  });

  return created;
}

export async function updateBusinessLinkAdmin(
  admin: UserProfile,
  businessId: number,
  linkId: number,
  input: Partial<HubLinkInput>,
  qrCodeId: number | null = null
) {
  await assertCanEditShopLinks(admin, businessId);
  const [existing] = await db
    .select()
    .from(businessLinks)
    .where(and(eq(businessLinks.id, linkId), linkScope(businessId, qrCodeId)))
    .limit(1);

  if (!existing) {
    throw new DomainError('Business link not found.', 404);
  }

  const nextType = (input.linkType ?? existing.linkType) as HubLinkType;
  const rawUrl = input.destinationUrl ?? existing.destinationUrl;
  const check = validateHubLinkUrl(nextType, rawUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new DomainError(check.error ?? 'Invalid destination URL.', 400);
  }

  const [updated] = await db.transaction(async (tx) => {
    const rows = await tx
      .update(businessLinks)
      .set({
        linkType: nextType,
        label: input.label !== undefined ? input.label.trim() : existing.label,
        description:
          input.description !== undefined ? input.description?.trim() || null : existing.description,
        destinationUrl: check.normalizedUrl!,
        displayOrder: input.displayOrder ?? existing.displayOrder,
        isEnabled: input.isEnabled ?? existing.isEnabled,
        updatedAt: new Date(),
      })
      .where(and(eq(businessLinks.id, linkId), linkScope(businessId, qrCodeId)))
      .returning();
    await tx
      .update(businesses)
      .set({ updatedAt: new Date() })
      .where(eq(businesses.id, businessId));
    return rows;
  });

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'business_link.update',
    targetType: 'business_link',
    targetId: String(updated.id),
    metadata: {
      businessId,
      linkType: updated.linkType,
      isEnabled: updated.isEnabled,
    },
  });

  return updated;
}

export async function deleteBusinessLinkAdmin(
  admin: UserProfile,
  businessId: number,
  linkId: number,
  qrCodeId: number | null = null
) {
  await assertCanEditShopLinks(admin, businessId);
  const deleted = await db.transaction(async (tx) => {
    const rows = await tx
      .delete(businessLinks)
      .where(and(eq(businessLinks.id, linkId), linkScope(businessId, qrCodeId)))
      .returning();
    if (rows.length > 0) {
      await tx
        .update(businesses)
        .set({ updatedAt: new Date() })
        .where(eq(businesses.id, businessId));
    }
    return rows;
  });

  if (deleted.length === 0) {
    throw new DomainError('Business link not found.', 404);
  }

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'business_link.delete',
    targetType: 'business_link',
    targetId: String(linkId),
    metadata: { businessId, label: deleted[0].label, linkType: deleted[0].linkType },
  });

  return { deleted: true, id: linkId };
}

export async function reorderBusinessLinksAdmin(
  admin: UserProfile,
  businessId: number,
  linkIds: number[],
  qrCodeId: number | null = null
) {
  await assertCanEditShopLinks(admin, businessId);
  const existing = await db
    .select({ id: businessLinks.id })
    .from(businessLinks)
    .where(linkScope(businessId, qrCodeId));

  const existingIdSet = new Set(existing.map((r) => r.id));
  const uniqueRequested = Array.from(new Set(linkIds));
  if (
    uniqueRequested.length !== existing.length ||
    !uniqueRequested.every((id) => existingIdSet.has(id))
  ) {
    throw new DomainError('Reorder list must include every link in this list.', 400);
  }

  await db.transaction(async (tx) => {
    for (let i = 0; i < uniqueRequested.length; i++) {
      await tx
        .update(businessLinks)
        .set({ displayOrder: i, updatedAt: new Date() })
        .where(and(eq(businessLinks.id, uniqueRequested[i]), linkScope(businessId, qrCodeId)));
    }
    await tx
      .update(businesses)
      .set({ updatedAt: new Date() })
      .where(eq(businesses.id, businessId));
  });

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'business_links.reorder',
    targetType: 'business',
    targetId: String(businessId),
    metadata: { orderCount: uniqueRequested.length },
  });

  return db
    .select()
    .from(businessLinks)
    .where(linkScope(businessId, qrCodeId))
    .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id));
}

// ---- Links of one box ----
// A box shows the shop's links until it is given links of its own.

async function resolveBoxForLinks(actor: UserProfile, qrCodeId: number) {
  const [qr] = await db.select().from(qrCodes).where(eq(qrCodes.id, qrCodeId)).limit(1);
  if (!qr || (actor.role !== 'admin' && qr.ownerUid !== actor.uid)) {
    throw new DomainError('QR code not found.', 404);
  }
  if (!qr.businessId) {
    throw new DomainError('Link this QR box to a shop before customising it.', 400);
  }
  return { qr, businessId: qr.businessId };
}

export async function getBoxLinks(actor: UserProfile, qrCodeId: number) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  const ordered = [asc(businessLinks.displayOrder), asc(businessLinks.id)] as const;
  const [links, shopLinks] = await Promise.all([
    db.select().from(businessLinks).where(linkScope(businessId, qr.id)).orderBy(...ordered),
    db.select().from(businessLinks).where(linkScope(businessId, null)).orderBy(...ordered),
  ]);
  return { publicCode: qr.publicCode, usesShopLinks: links.length === 0, links, shopLinks };
}

// Start a box's own list from a copy of the shop's links, so the owner edits rather than retypes.
export async function customiseBoxLinks(actor: UserProfile, qrCodeId: number) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  const copied = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: businessLinks.id })
      .from(businessLinks)
      .where(linkScope(businessId, qr.id))
      .limit(1);
    if (existing) return 0;
    const shopLinks = await tx
      .select()
      .from(businessLinks)
      .where(linkScope(businessId, null))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id));
    if (shopLinks.length === 0) return 0;
    await tx.insert(businessLinks).values(
      shopLinks.map((l, idx) => ({
        businessId,
        qrCodeId: qr.id,
        linkType: l.linkType,
        label: l.label,
        description: l.description,
        destinationUrl: l.destinationUrl,
        displayOrder: idx,
        isEnabled: l.isEnabled,
      }))
    );
    return shopLinks.length;
  });

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'qr_links.customise',
    targetType: 'qr_code',
    targetId: qr.publicCode,
    metadata: { businessId, copied },
  });
  return getBoxLinks(actor, qrCodeId);
}

// Drop a box's own links so it shows the shop's again.
export async function resetBoxLinks(actor: UserProfile, qrCodeId: number) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  const removed = await db
    .delete(businessLinks)
    .where(linkScope(businessId, qr.id))
    .returning({ id: businessLinks.id });

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'qr_links.reset',
    targetType: 'qr_code',
    targetId: qr.publicCode,
    metadata: { businessId, removed: removed.length },
  });
  return getBoxLinks(actor, qrCodeId);
}

// ---- Page design of one box ----

export async function getBoxDesign(actor: UserProfile, qrCodeId: number): Promise<PageDesign | null> {
  const { qr } = await resolveBoxForLinks(actor, qrCodeId);
  const [row] = await db
    .select({ design: qrPageDesigns.design })
    .from(qrPageDesigns)
    .where(eq(qrPageDesigns.qrCodeId, qr.id))
    .limit(1);
  return normalizePageDesign(row?.design);
}

// Saving the untouched default removes the row, so the box simply follows the shop theme again.
export async function saveBoxDesign(
  actor: UserProfile,
  qrCodeId: number,
  design: PageDesign | null
): Promise<PageDesign | null> {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  const next = design && !isDefaultPageDesign(design) ? await persistPageDesignImages(design) : null;

  if (next) {
    await db
      .insert(qrPageDesigns)
      .values({ qrCodeId: qr.id, design: next })
      .onConflictDoUpdate({
        target: qrPageDesigns.qrCodeId,
        set: { design: next, updatedAt: new Date() },
      });
  } else {
    await db.delete(qrPageDesigns).where(eq(qrPageDesigns.qrCodeId, qr.id));
  }

  await recordAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: next ? 'qr_design.save' : 'qr_design.reset',
    targetType: 'qr_code',
    targetId: qr.publicCode,
    metadata: next
      ? { businessId, layers: next.layers.length, hasCover: Boolean(next.coverImage) }
      : { businessId },
  });
  return next;
}

export async function createBoxLink(actor: UserProfile, qrCodeId: number, input: HubLinkInput) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  return createBusinessLinkAdmin(actor, businessId, input, qr.id);
}

export async function updateBoxLink(
  actor: UserProfile,
  qrCodeId: number,
  linkId: number,
  input: Partial<HubLinkInput>
) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  return updateBusinessLinkAdmin(actor, businessId, linkId, input, qr.id);
}

export async function deleteBoxLink(actor: UserProfile, qrCodeId: number, linkId: number) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  return deleteBusinessLinkAdmin(actor, businessId, linkId, qr.id);
}

export async function reorderBoxLinks(actor: UserProfile, qrCodeId: number, linkIds: number[]) {
  const { qr, businessId } = await resolveBoxForLinks(actor, qrCodeId);
  return reorderBusinessLinksAdmin(actor, businessId, linkIds, qr.id);
}

export async function linkQrCodesToBusinessAdmin(
  admin: UserProfile,
  businessId: number,
  qrCodeIds: number[]
) {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can link QR codes to businesses.', 403);
  }
  const [biz] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!biz) {
    throw new DomainError('Business not found.', 404);
  }
  if (qrCodeIds.length === 0) return [];

  const requested = await db.select().from(qrCodes).where(inArray(qrCodes.id, qrCodeIds));
  const foreign = requested.filter((q) => q.businessId !== null && q.businessId !== biz.id);
  if (foreign.length > 0) {
    throw new DomainError(
      `QR ${foreign.map((q) => q.publicCode).join(', ')} already belongs to another business. Move it from its QR Boxes page first.`,
      409
    );
  }

  await db
    .delete(businessLinks)
    .where(and(inArray(businessLinks.qrCodeId, qrCodeIds), ne(businessLinks.businessId, biz.id)));

  const updated = await db
    .update(qrCodes)
    .set({
      businessId: biz.id,
      ownerUid: biz.ownerUid,
      businessName: biz.name,
      hubMode: true,
      status: 'active',
      updatedAt: new Date(),
    })
    .where(inArray(qrCodes.id, qrCodeIds))
    .returning();

  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: 'admin.business_link_qrs',
    targetType: 'business',
    targetId: String(businessId),
    metadata: { qrCodeIds },
  });

  return updated;
}

export interface PublicSmartHubPayload {
  found: boolean;
  publicCode: string;
  status: QrStatus | 'unpublished' | 'not_found';
  isPreview?: boolean;
  business: {
    name: string;
    categorySlug: BusinessCategorySlug;
    categoryName: string;
    branchName: string | null;
    publicAddress: string | null;
    openingHours: string | null;
    contactPhone: string | null;
    description: string | null;
    logoUrl: string | null;
    bannerUrl: string | null;
    themePreset: SmartHubThemePreset;
    isPublished?: boolean;
    preferredLanguages: ReviewLanguage[];
  } | null;
  links: Array<{
    id: number;
    linkType: HubLinkType;
    label: string;
    description: string | null;
    destinationUrl: string;
    displayOrder: number;
    isEnabled?: boolean;
  }>;
  googleReviewUrl: string | null;
  tags: Array<{
    id: number;
    tagKey: string;
    label: string;
    sentiment: TagSentiment;
  }>;
  // The box's own page design, when it has one
  design?: PageDesign | null;
}

async function assembleBusinessHubPayload(
  businessRow: typeof businesses.$inferSelect,
  options: { isPreview: boolean }
): Promise<PublicSmartHubPayload> {
  const categorySlug: BusinessCategorySlug = (BUSINESS_CATEGORIES as readonly string[]).includes(
    businessRow.categorySlug
  )
    ? (businessRow.categorySlug as BusinessCategorySlug)
    : 'other';

  const [catRows, rawLinks, linkedQrs] = await Promise.all([
    db
      .select()
      .from(categoryCatalog)
      .where(inArray(categoryCatalog.slug, [categorySlug, 'other'])),
    db
      .select({
        id: businessLinks.id,
        linkType: businessLinks.linkType,
        label: businessLinks.label,
        description: businessLinks.description,
        destinationUrl: businessLinks.destinationUrl,
        displayOrder: businessLinks.displayOrder,
        isEnabled: businessLinks.isEnabled,
      })
      .from(businessLinks)
      .where(linkScope(businessRow.id, null))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id)),
    db
      .select({ publicCode: qrCodes.publicCode })
      .from(qrCodes)
      .where(eq(qrCodes.businessId, businessRow.id))
      .limit(1),
  ]);

  const catRow = catRows.find((c) => c.slug === categorySlug) ?? catRows.find((c) => c.slug === 'other');
  const activeTags = catRow
    ? await db
        .select({
          id: categoryTags.id,
          tagKey: categoryTags.tagKey,
          label: categoryTags.label,
          sentiment: categoryTags.sentiment,
        })
        .from(categoryTags)
        .where(and(eq(categoryTags.categoryId, catRow.id), eq(categoryTags.isActive, true)))
        .orderBy(asc(categoryTags.id))
    : [];

  const googleReviewLink = rawLinks.find((l) => l.linkType === 'google_review' && l.isEnabled);

  return {
    found: true,
    publicCode: linkedQrs[0]?.publicCode ?? 'PREVIEW01',
    status: businessRow.isPublished && businessRow.isActive !== false ? 'active' : 'unpublished',
    isPreview: options.isPreview,
    business: {
      name: businessRow.name,
      categorySlug,
      categoryName: categoryDisplayName(categorySlug, businessRow.categoryCustomName),
      branchName: businessRow.branchName,
      publicAddress: businessRow.publicAddress,
      openingHours: businessRow.openingHours,
      contactPhone: businessRow.contactPhone,
      description: businessRow.description,
      logoUrl: businessRow.logoUrl,
      bannerUrl: businessRow.bannerUrl,
      themePreset: normalizeThemePreset(businessRow.themePreset),
      isPublished: options.isPreview ? businessRow.isPublished : undefined,
      preferredLanguages: (businessRow.preferredLanguages?.filter((l) =>
        (REVIEW_LANGUAGES as readonly string[]).includes(l)
      ) as ReviewLanguage[]) ?? ['en', 'hi', 'hinglish'],
    },
    links: rawLinks.map((l) => ({
      ...l,
      linkType: l.linkType as HubLinkType,
    })),
    googleReviewUrl: googleReviewLink?.destinationUrl ?? null,
    tags: activeTags.map((t) => ({
      ...t,
      sentiment: t.sentiment as TagSentiment,
    })),
  };
}

export async function getBusinessAdminPreview(
  admin: UserProfile,
  businessId: number
): Promise<PublicSmartHubPayload> {
  if (admin.role !== 'admin') {
    throw new DomainError('Only Super Admin can preview unpublished business Smart Hubs.', 403);
  }
  await ensureCatalogSeeded();
  const [businessRow] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .limit(1);

  if (!businessRow) {
    throw new DomainError('Business not found.', 404);
  }
  return assembleBusinessHubPayload(businessRow, { isPreview: true });
}

export async function getPublicSmartHubByCode(code: string): Promise<PublicSmartHubPayload> {
  await ensureCatalogSeeded();
  const normalized = code.trim().toUpperCase();

  const [qr] = await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.publicCode, normalized))
    .limit(1);

  const unavailable = (
    status: PublicSmartHubPayload['status'],
    found = true
  ): PublicSmartHubPayload => ({
    found,
    publicCode: qr?.publicCode ?? normalized,
    status,
    business: null,
    links: [],
    googleReviewUrl: null,
    tags: [],
  });

  if (!qr) {
    return unavailable('not_found', false);
  }
  if (qr.status !== 'active') {
    return unavailable(qr.status as QrStatus);
  }

  // A box that is not linked to a shop has nothing to show yet.
  const [businessRow] = qr.businessId
    ? await db.select().from(businesses).where(eq(businesses.id, qr.businessId)).limit(1)
    : [];
  if (!businessRow) {
    return unavailable('unconfigured');
  }
  if (!businessRow.isPublished || businessRow.isActive === false) {
    return unavailable('unpublished');
  }

  const categorySlug: BusinessCategorySlug = (BUSINESS_CATEGORIES as readonly string[]).includes(
    businessRow.categorySlug
  )
    ? (businessRow.categorySlug as BusinessCategorySlug)
    : 'other';

  const [catRows, designRow, scopedLinks] = await Promise.all([
    db
      .select()
      .from(categoryCatalog)
      .where(inArray(categoryCatalog.slug, [categorySlug, 'other'])),
    db
      .select({ design: qrPageDesigns.design })
      .from(qrPageDesigns)
      .where(eq(qrPageDesigns.qrCodeId, qr.id))
      .limit(1),
    db
      .select({
        id: businessLinks.id,
        qrCodeId: businessLinks.qrCodeId,
        linkType: businessLinks.linkType,
        label: businessLinks.label,
        description: businessLinks.description,
        destinationUrl: businessLinks.destinationUrl,
        displayOrder: businessLinks.displayOrder,
        isEnabled: businessLinks.isEnabled,
      })
      .from(businessLinks)
      .where(or(linkScope(businessRow.id, null), linkScope(businessRow.id, qr.id)))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id)),
  ]);

  const catRow = catRows.find((c) => c.slug === categorySlug) ?? catRows.find((c) => c.slug === 'other');
  const activeTags = catRow
    ? await db
        .select({
          id: categoryTags.id,
          tagKey: categoryTags.tagKey,
          label: categoryTags.label,
          sentiment: categoryTags.sentiment,
        })
        .from(categoryTags)
        .where(and(eq(categoryTags.categoryId, catRow.id), eq(categoryTags.isActive, true)))
        .orderBy(asc(categoryTags.id))
    : [];

  // A box with its own links shows those instead of the shop links.
  const hasOwnLinks = scopedLinks.some((l) => l.qrCodeId === qr.id);
  const rawLinks = scopedLinks.filter(
    (l) => l.isEnabled && (hasOwnLinks ? l.qrCodeId === qr.id : l.qrCodeId === null)
  );

  return {
    found: true,
    publicCode: qr.publicCode,
    status: 'active',
    business: {
      name: businessRow.name,
      categorySlug,
      categoryName: categoryDisplayName(categorySlug, businessRow.categoryCustomName),
      branchName: businessRow.branchName,
      publicAddress: businessRow.publicAddress,
      openingHours: businessRow.openingHours,
      contactPhone: businessRow.contactPhone,
      description: businessRow.description,
      logoUrl: businessRow.logoUrl,
      bannerUrl: businessRow.bannerUrl,
      themePreset: normalizeThemePreset(businessRow.themePreset),
      preferredLanguages: (businessRow.preferredLanguages?.filter((l) =>
        (REVIEW_LANGUAGES as readonly string[]).includes(l)
      ) as ReviewLanguage[]) ?? ['en', 'hi', 'hinglish'],
    },
    links: rawLinks.map((l) => ({
      id: l.id,
      linkType: l.linkType as HubLinkType,
      label: l.label,
      description: l.description,
      destinationUrl: l.destinationUrl,
      displayOrder: l.displayOrder,
    })),
    googleReviewUrl: rawLinks.find((l) => l.linkType === 'google_review')?.destinationUrl ?? null,
    design: normalizePageDesign(designRow[0]?.design),
    tags: activeTags.map((t) => ({
      ...t,
      sentiment: t.sentiment as TagSentiment,
    })),
  };
}

function classifyClickDevice(userAgent?: string): string {
  const ua = (userAgent || '').toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet';
  if (/mobi|android|iphone|ipod/.test(ua)) return 'mobile';
  if (/mozilla|chrome|safari|firefox|edg/.test(ua)) return 'desktop';
  return 'other';
}

function isAutomatedCrawler(userAgent?: string): boolean {
  const ua = (userAgent || '').toLowerCase();
  return /bot|crawler|spider|headless|slurp|bingpreview|curl|wget|python-requests/.test(ua);
}

export async function recordPublicHubLinkClick(params: {
  code: string;
  linkId: number;
  userAgent?: string;
  clientIp: string;
}) {
  const normalized = params.code.trim().toUpperCase();
  const limit = await hubClickRateLimiter.consume(`${params.clientIp}:${normalized}`);
  if (!limit.allowed) {
    throw new DomainError('Click tracking rate limit exceeded.', 429);
  }

  if (isAutomatedCrawler(params.userAgent)) {
    return { recorded: false };
  }

  const [qr] = await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.publicCode, normalized))
    .limit(1);

  if (!qr || qr.status !== 'active' || !qr.businessId) {
    return { recorded: false };
  }

  const [biz] = await db
    .select({ id: businesses.id, isPublished: businesses.isPublished })
    .from(businesses)
    .where(eq(businesses.id, qr.businessId))
    .limit(1);

  if (!biz || !biz.isPublished) {
    return { recorded: false };
  }

  const [link] = await db
    .select({
      id: businessLinks.id,
      businessId: businessLinks.businessId,
      linkType: businessLinks.linkType,
      isEnabled: businessLinks.isEnabled,
    })
    .from(businessLinks)
    .where(
      and(
        eq(businessLinks.id, params.linkId),
        eq(businessLinks.businessId, biz.id),
        eq(businessLinks.isEnabled, true)
      )
    )
    .limit(1);

  if (!link) {
    return { recorded: false };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(businessLinks)
      .set({ clickCount: sql`${businessLinks.clickCount} + 1` })
      .where(eq(businessLinks.id, link.id));
    await tx.insert(businessLinkClicks).values({
      businessId: biz.id,
      businessLinkId: link.id,
      qrCodeId: qr.id,
      linkType: link.linkType,
      deviceType: classifyClickDevice(params.userAgent),
    });
  });

  return { recorded: true };
}

export async function getBusinessHubAnalytics(
  requester: UserProfile,
  businessId: number | null,
  days = 14
) {
  const windowDays = Math.min(90, Math.max(7, days));
  const [biz] =
    businessId !== null
      ? await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1)
      : await db
          .select()
          .from(businesses)
          .where(eq(businesses.ownerUid, requester.uid))
          .orderBy(asc(businesses.id))
          .limit(1);

  if (!biz) {
    throw new DomainError('Business profile not found.', 404);
  }
  if (requester.role !== 'admin' && biz.ownerUid !== requester.uid) {
    throw new DomainError('You do not have permission to view analytics for this business.', 403);
  }

  const startDate = new Date();
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (windowDays - 1));

  const [bizQrs, bizLinks, clickEvents] = await Promise.all([
    db.select().from(qrCodes).where(eq(qrCodes.businessId, biz.id)),
    db
      .select()
      .from(businessLinks)
      .where(eq(businessLinks.businessId, biz.id))
      .orderBy(asc(businessLinks.displayOrder), asc(businessLinks.id)),
    db
      .select()
      .from(businessLinkClicks)
      .where(
        and(eq(businessLinkClicks.businessId, biz.id), gte(businessLinkClicks.clickedAt, startDate))
      )
      .orderBy(desc(businessLinkClicks.clickedAt)),
  ]);

  const qrIds = bizQrs.map((q) => q.id);
  const scanEvents =
    qrIds.length > 0
      ? await db
          .select()
          .from(qrScanEvents)
          .where(and(inArray(qrScanEvents.qrCodeId, qrIds), gte(qrScanEvents.scannedAt, startDate)))
      : [];

  const dailyMap = new Map<string, { visits: number; clicks: number }>();
  for (let i = 0; i < windowDays; i++) {
    const d = new Date(startDate);
    d.setUTCDate(startDate.getUTCDate() + i);
    dailyMap.set(d.toISOString().slice(0, 10), { visits: 0, clicks: 0 });
  }

  for (const s of scanEvents) {
    const key = s.scannedAt.toISOString().slice(0, 10);
    const entry = dailyMap.get(key);
    if (entry) entry.visits += 1;
  }
  for (const c of clickEvents) {
    const key = c.clickedAt.toISOString().slice(0, 10);
    const entry = dailyMap.get(key);
    if (entry) entry.clicks += 1;
  }

  const typeMap = new Map<HubLinkType, number>();
  const linkWindowMap = new Map<number, number>();
  const qrWindowClickMap = new Map<number, number>();

  for (const c of clickEvents) {
    const lt = c.linkType as HubLinkType;
    typeMap.set(lt, (typeMap.get(lt) ?? 0) + 1);
    if (c.businessLinkId) {
      linkWindowMap.set(c.businessLinkId, (linkWindowMap.get(c.businessLinkId) ?? 0) + 1);
    }
    if (c.qrCodeId) {
      qrWindowClickMap.set(c.qrCodeId, (qrWindowClickMap.get(c.qrCodeId) ?? 0) + 1);
    }
  }

  const totalVisitsAllTime = bizQrs.reduce((sum, q) => sum + q.scanCount, 0);
  const totalClicksAllTime = bizLinks.reduce((sum, l) => sum + l.clickCount, 0);

  return {
    days: windowDays,
    totalVisitsAllTime,
    totalVisitsInWindow: scanEvents.length,
    totalClicksAllTime,
    totalClicksInWindow: clickEvents.length,
    clicksByLinkType: Array.from(typeMap.entries()).map(([linkType, clicks]) => ({
      linkType,
      clicks,
    })),
    clicksByLink: bizLinks.map((l) => ({
      linkId: l.id,
      label: l.label,
      linkType: l.linkType as HubLinkType,
      isEnabled: l.isEnabled,
      totalClicks: l.clickCount,
      windowClicks: linkWindowMap.get(l.id) ?? 0,
    })),
    visitsByQr: bizQrs.map((q) => ({
      qrId: q.id,
      publicCode: q.publicCode,
      status: q.status as QrStatus,
      totalVisits: q.scanCount,
      windowClicks: qrWindowClickMap.get(q.id) ?? 0,
    })),
    dailySeries: Array.from(dailyMap.entries()).map(([date, val]) => ({
      date,
      visits: val.visits,
      clicks: val.clicks,
    })),
  };
}

export async function getCategoryTagsCountBySlug(slug: BusinessCategorySlug): Promise<number> {
  await ensureCatalogSeeded();
  const [cat] = await db
    .select({ id: categoryCatalog.id })
    .from(categoryCatalog)
    .where(eq(categoryCatalog.slug, slug))
    .limit(1);
  if (!cat) return 0;
  const [row] = await db
    .select({ cnt: sql<number>`count(*)::int` })
    .from(categoryTags)
    .where(and(eq(categoryTags.categoryId, cat.id), eq(categoryTags.isActive, true)));
  return row?.cnt ?? 0;
}
