import { z } from 'zod';
import { isStoredImageRef } from '../media.ts';
import { ownerLoginSchema } from './auth.ts';

export const QR_CATEGORIES = ['google_review', 'social_media', 'custom_url'] as const;
export type QrCategory = (typeof QR_CATEGORIES)[number];

export const BUSINESS_CATEGORIES = [
  'cafe',
  'restaurant',
  'hotel',
  'salon',
  'retail',
  'bakery',
  'grocery',
  'fashion',
  'jewelry',
  'electronics',
  'furniture',
  'florist',
  'bar',
  'food_truck',
  'catering',
  'gym',
  'sports',
  'clinic',
  'dentist',
  'pharmacy',
  'veterinary',
  'spa',
  'coworking',
  'real_estate',
  'interior_design',
  'photography',
  'events',
  'travel',
  'education',
  'automotive',
  'repair',
  'laundry',
  'cleaning',
  'security',
  'logistics',
  'it_services',
  'consulting',
  'legal',
  'finance',
  'entertainment',
  'ngo',
  'pet_care',
  'other',
] as const;
export type BusinessCategorySlug = (typeof BUSINESS_CATEGORIES)[number];

export const BUSINESS_CATEGORY_LABELS: Record<BusinessCategorySlug, string> = {
  cafe: 'Cafe',
  restaurant: 'Restaurant',
  hotel: 'Hotel',
  salon: 'Salon & Beauty',
  retail: 'Retail & General Store',
  bakery: 'Bakery & Dessert',
  grocery: 'Grocery & Supermarket',
  fashion: 'Fashion & Clothing',
  jewelry: 'Jewellery',
  electronics: 'Electronics & Mobile Shop',
  furniture: 'Furniture & Home Decor',
  florist: 'Florist & Gift Shop',
  bar: 'Bar & Pub',
  food_truck: 'Food Truck & Street Food',
  catering: 'Catering Service',
  gym: 'Gym & Fitness',
  sports: 'Sports & Recreation',
  clinic: 'Clinic & Healthcare',
  dentist: 'Dentist & Dental Clinic',
  pharmacy: 'Pharmacy',
  veterinary: 'Veterinary & Pet Clinic',
  spa: 'Spa & Wellness',
  coworking: 'Coworking Space',
  real_estate: 'Real Estate & Property',
  interior_design: 'Interior Design & Architecture',
  photography: 'Photography & Studio',
  events: 'Events & Wedding Services',
  travel: 'Travel & Tours',
  education: 'Coaching & Education',
  automotive: 'Auto Service',
  repair: 'Repair & Maintenance',
  laundry: 'Laundry & Dry Cleaning',
  cleaning: 'Cleaning Service',
  security: 'Security Service',
  logistics: 'Courier & Logistics',
  it_services: 'IT & Computer Services',
  consulting: 'Consulting & Agency',
  legal: 'Legal & Accounting',
  finance: 'Finance & Insurance',
  entertainment: 'Entertainment & Cinema',
  ngo: 'NGO & Community',
  pet_care: 'Pet Care & Grooming',
  other: 'General Business',
};

// The picker spells out what "other" means, so owners know they can type their own category.
export const BUSINESS_CATEGORY_OPTION_LABELS: Record<BusinessCategorySlug, string> = {
  ...BUSINESS_CATEGORY_LABELS,
  other: 'Other — write your own category',
};

// A shop in the "other" bucket may carry a free-text category name (e.g. "Photography Studio").
export function categoryDisplayName(
  slug: BusinessCategorySlug,
  customName?: string | null
): string {
  const trimmed = customName?.trim();
  if (slug === 'other' && trimmed) return trimmed.slice(0, 60);
  return BUSINESS_CATEGORY_LABELS[slug];
}

export const HUB_LINK_TYPES = [
  'google_review',
  'whatsapp',
  'instagram',
  'facebook',
  'website',
  'menu',
  'booking',
  'maps',
  'youtube',
  'linkedin',
  'custom',
] as const;
export type HubLinkType = (typeof HUB_LINK_TYPES)[number];

export const HUB_LINK_LABELS: Record<HubLinkType, string> = {
  google_review: 'Google Reviews',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
  website: 'Website',
  menu: 'Digital Menu',
  booking: 'Booking / Appointment',
  maps: 'Google Maps Directions',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  custom: 'Other URL',
};

export const SMART_HUB_THEME_PRESETS = ['white', 'black'] as const;
export type SmartHubThemePreset = (typeof SMART_HUB_THEME_PRESETS)[number];

export const SMART_HUB_THEME_LABELS: Record<SmartHubThemePreset, string> = {
  white: 'White & Black',
  black: 'Black & White',
};

// Old shops may still store one of the previous ten theme names. Map them to the two themes.
export function normalizeThemePreset(raw?: string | null): SmartHubThemePreset {
  if (raw === 'white' || raw === 'black') return raw;
  if (raw === 'crisp_light' || raw === 'rose_quartz' || raw === 'sunset_peach' || raw === 'mono_slate') {
    return 'white';
  }
  return 'black';
}

export const REVIEW_LANGUAGES = ['en', 'hi', 'hinglish'] as const;
export type ReviewLanguage = (typeof REVIEW_LANGUAGES)[number];

export const REVIEW_LANGUAGE_LABELS: Record<ReviewLanguage, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  hinglish: 'Hinglish',
};

export const TAG_SENTIMENTS = ['positive', 'neutral', 'negative'] as const;
export type TagSentiment = (typeof TAG_SENTIMENTS)[number];

export const CATEGORY_PROMPT_KEY_MAP: Record<BusinessCategorySlug, string> = {
  cafe: 'cafe_review_v1',
  restaurant: 'restaurant_review_v1',
  hotel: 'hotel_review_v1',
  salon: 'salon_review_v1',
  retail: 'retail_review_v1',
  bar: 'bar_review_v1',
  bakery: 'bakery_review_v1',
  gym: 'gym_review_v1',
  clinic: 'clinic_review_v1',
  pharmacy: 'pharmacy_review_v1',
  spa: 'spa_review_v1',
  coworking: 'coworking_review_v1',
  automotive: 'automotive_review_v1',
  education: 'education_review_v1',
  pet_care: 'pet_care_review_v1',
  grocery: 'retail_review_v1',
  fashion: 'retail_review_v1',
  jewelry: 'retail_review_v1',
  electronics: 'retail_review_v1',
  furniture: 'retail_review_v1',
  florist: 'retail_review_v1',
  food_truck: 'restaurant_review_v1',
  catering: 'restaurant_review_v1',
  sports: 'gym_review_v1',
  dentist: 'clinic_review_v1',
  veterinary: 'pet_care_review_v1',
  real_estate: 'general_business_review_v1',
  interior_design: 'general_business_review_v1',
  photography: 'general_business_review_v1',
  events: 'general_business_review_v1',
  travel: 'general_business_review_v1',
  repair: 'general_business_review_v1',
  laundry: 'general_business_review_v1',
  cleaning: 'general_business_review_v1',
  security: 'general_business_review_v1',
  logistics: 'general_business_review_v1',
  it_services: 'general_business_review_v1',
  consulting: 'general_business_review_v1',
  legal: 'general_business_review_v1',
  finance: 'general_business_review_v1',
  entertainment: 'general_business_review_v1',
  ngo: 'general_business_review_v1',
  other: 'general_business_review_v1',
};

export function getPromptKeyForCategory(categorySlug: string): string | null {
  if ((BUSINESS_CATEGORIES as readonly string[]).includes(categorySlug)) {
    return CATEGORY_PROMPT_KEY_MAP[categorySlug as BusinessCategorySlug];
  }
  return null;
}

export const SOCIAL_PLATFORMS = [
  'instagram',
  'facebook',
  'youtube',
  'linkedin',
  'whatsapp',
  'tiktok',
  'x',
  'other',
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const QR_STATUSES = [
  'unconfigured',
  'unclaimed',
  'active',
  'disabled',
  'archived',
  'revoked',
  'expired',
] as const;
export type QrStatus = (typeof QR_STATUSES)[number];
export type QrStatusFilter = 'all' | 'active' | 'inactive' | 'archived';

export const USER_ROLES = ['admin', 'customer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const CATEGORY_LABELS: Record<QrCategory, string> = {
  google_review: 'Google Reviews',
  social_media: 'Social Media',
  custom_url: 'Custom URL',
};

export const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  whatsapp: 'WhatsApp',
  tiktok: 'TikTok',
  x: 'X (Twitter)',
  other: 'Other Social Profile',
};

const PLATFORM_ALLOWED_HOSTS: Record<Exclude<SocialPlatform, 'other'>, string[]> = {
  instagram: ['instagram.com', 'instagr.am'],
  facebook: ['facebook.com', 'fb.com', 'fb.me'],
  youtube: ['youtube.com', 'youtu.be'],
  linkedin: ['linkedin.com'],
  whatsapp: ['wa.me', 'api.whatsapp.com', 'chat.whatsapp.com', 'whatsapp.com'],
  tiktok: ['tiktok.com'],
  x: ['x.com', 'twitter.com'],
};

function isPrivateOrLoopbackHost(hostname: string): boolean {
  let lower = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (lower.startsWith('::ffff:')) {
    lower = lower.slice('::ffff:'.length);
  }
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '::' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost')
  ) {
    return true;
  }
  if (/^(fe80:|fc[0-9a-f]{2}:|fd[0-9a-f]{2}:)/i.test(lower)) {
    return true;
  }
  if (
    /^127\./.test(lower) ||
    /^0\./.test(lower) ||
    /^10\./.test(lower) ||
    /^192\.168\./.test(lower) ||
    /^169\.254\./.test(lower)
  ) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(lower)) {
    return true;
  }
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(lower)) {
    return true;
  }
  return false;
}

function hostMatches(hostname: string, domain: string): boolean {
  const h = hostname.toLowerCase();
  return h === domain || h.endsWith(`.${domain}`);
}

function isGoogleReviewHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    hostMatches(h, 'g.page') ||
    hostMatches(h, 'maps.app.goo.gl') ||
    hostMatches(h, 'goo.gl') ||
    h === 'search.google.com'
  ) {
    return true;
  }
  if (/^(www\.|maps\.)?google\.[a-z]{2,}(\.[a-z]{2,})?$/.test(h)) {
    return true;
  }
  return false;
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
}

export function validateDestinationUrl(
  rawUrl: string,
  category: QrCategory,
  platform?: SocialPlatform | null
): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { valid: false, error: 'Destination URL must be between 1 and 2048 characters.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'Only HTTPS destination URLs are permitted.' };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return { valid: false, error: 'Destination URL must include a valid public domain.' };
  }

  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    return { valid: false, error: 'Private or local network URLs are not permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, error: 'Embedded URL credentials are not permitted.' };
  }

  if (category === 'google_review') {
    if (!isGoogleReviewHost(parsed.hostname)) {
      return {
        valid: false,
        error:
          'Google Review URL must be a valid Google domain (such as g.page, search.google.com, maps.app.goo.gl, or google.com/maps).',
      };
    }
  }

  if (category === 'social_media') {
    if (!platform) {
      return { valid: false, error: 'Select a social media platform.' };
    }
    if (platform !== 'other') {
      const allowedHosts = PLATFORM_ALLOWED_HOSTS[platform];
      const matchesPlatform = allowedHosts.some((domain) => hostMatches(parsed.hostname, domain));
      if (!matchesPlatform) {
        return {
          valid: false,
          error: `URL domain does not match ${PLATFORM_LABELS[platform]}. Choose "Other Social Profile" if using a different domain.`,
        };
      }
    }
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

export function validateHubLinkUrl(linkType: HubLinkType, rawInput: string): UrlValidationResult {
  let trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Destination URL or phone number is required.' };
  }

  if (linkType === 'whatsapp' && !/^https?:\/\//i.test(trimmed)) {
    const digits = trimmed.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 15) {
      return {
        valid: false,
        error: 'Enter a valid WhatsApp phone number with country code (7–15 digits) or an https://wa.me/... link.',
      };
    }
    trimmed = `https://wa.me/${digits}`;
  }

  if ((linkType === 'custom' || linkType === 'booking') && /^tel:/i.test(trimmed)) {
    if (!/^tel:\+?[0-9][0-9\s\-()]{6,18}$/i.test(trimmed)) {
      return {
        valid: false,
        error: 'Enter a valid telephone link (e.g., tel:+919876543210).',
      };
    }
    const normalizedPhone = trimmed.slice(4).replace(/[^\d+]/g, '');
    if (normalizedPhone.replace(/[^\d]/g, '').length < 7) {
      return { valid: false, error: 'Telephone number must contain at least 7 digits.' };
    }
    return { valid: true, normalizedUrl: `tel:${normalizedPhone}` };
  }

  if (linkType === 'google_review') {
    return validateDestinationUrl(trimmed, 'google_review');
  }
  if (linkType === 'maps') {
    const mapsCheck = validateDestinationUrl(trimmed, 'google_review');
    if (!mapsCheck.valid) {
      return {
        valid: false,
        error:
          'Google Maps Directions URL must be a valid Google Maps domain (such as maps.app.goo.gl, google.com/maps, or g.page).',
      };
    }
    return mapsCheck;
  }
  if (
    linkType === 'whatsapp' ||
    linkType === 'instagram' ||
    linkType === 'facebook' ||
    linkType === 'youtube' ||
    linkType === 'linkedin'
  ) {
    return validateDestinationUrl(trimmed, 'social_media', linkType);
  }
  return validateDestinationUrl(trimmed, 'custom_url');
}

function validateBusinessImageInput(
  rawInput: string | null | undefined,
  maxBytes: number,
  kind: 'logo' | 'banner'
): {
  valid: boolean;
  normalizedUrl: string | null;
  error?: string;
} {
  if (!rawInput || rawInput.trim().length === 0) {
    return { valid: true, normalizedUrl: null };
  }
  const trimmed = rawInput.trim();
  if (isStoredImageRef(trimmed)) {
    return { valid: true, normalizedUrl: trimmed };
  }
  const label = kind === 'banner' ? 'banner' : 'logo';
  const maxKb = Math.round(maxBytes / 1024);
  const dataMatch = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(trimmed);
  if (dataMatch) {
    const base64Payload = dataMatch[2];
    const approxBytes = Math.floor((base64Payload.length * 3) / 4);
    if (approxBytes > maxBytes) {
      return {
        valid: false,
        normalizedUrl: null,
        error: `Uploaded ${label} image must be ${maxKb} KB or smaller.`,
      };
    }
    return { valid: true, normalizedUrl: trimmed };
  }
  if (/^data:/i.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: null,
      error: `Only PNG, JPEG, or WebP ${label} images are allowed (SVG data URLs are blocked).`,
    };
  }
  const urlCheck = validateDestinationUrl(trimmed, 'custom_url');
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return {
      valid: false,
      normalizedUrl: null,
      error: urlCheck.error ?? `${kind === 'banner' ? 'Banner' : 'Logo'} URL must be a valid HTTPS URL or uploaded PNG/JPEG/WebP image.`,
    };
  }
  return { valid: true, normalizedUrl: urlCheck.normalizedUrl };
}

export function validateBusinessLogoInput(rawInput?: string | null) {
  return validateBusinessImageInput(rawInput, 262_144, 'logo');
}

export function validateBusinessBannerInput(rawInput?: string | null) {
  return validateBusinessImageInput(rawInput, 524_288, 'banner');
}

// A QR box only needs to know which shop it belongs to. Its URL is assigned by the system.
export const createQrSchema = z.object({
  businessId: z.number().int().positive().nullable().optional(),
  label: z.string().trim().max(120).nullable().optional(),
  templateId: z.number().int().positive().nullable().optional(),
});

export const createBatchSchema = z.object({
  name: z.string().trim().min(2).max(120),
  quantity: z.number().int().min(1).max(100),
  orderReference: z.string().trim().max(120).nullable().optional(),
  businessId: z.number().int().positive().nullable().optional(),
  templateId: z.number().int().positive().nullable().optional(),
});

export const hubLinkInputSchema = z.object({
  linkType: z.enum(HUB_LINK_TYPES),
  label: z.string().trim().min(1).max(60),
  description: z.string().trim().max(120).nullable().optional(),
  destinationUrl: z.string().trim().min(4).max(2048),
  displayOrder: z.number().int().min(0).max(50).default(0),
  isEnabled: z.boolean().default(true),
});

export const adminUpdateStatusSchema = z.object({
  status: z.enum(['active', 'disabled', 'archived', 'revoked', 'expired']),
  reason: z.string().trim().min(3).max(300).optional(),
});

export const adminAssignQrSchema = z.object({
  businessId: z.number().int().positive().nullable(),
});

export const updateQrTemplateSelectionSchema = z.object({
  templateId: z.number().int().positive(),
});

export const createTemplateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  description: z.string().trim().min(2).max(240),
  compatibleCategories: z.array(z.enum(QR_CATEGORIES)).min(1),
  widthMm: z.number().int().min(30).max(420),
  heightMm: z.number().int().min(30).max(420),
  qrXMm: z.number().int().min(4).max(380),
  qrYMm: z.number().int().min(4).max(380),
  qrSizeMm: z.number().int().min(20).max(200),
  titleText: z.string().trim().min(1).max(80),
  subtitleText: z.string().trim().max(140),
  ctaText: z.string().trim().max(60),
  isPublished: z.boolean().default(true),
  hasBleedMarks: z.boolean().default(false),
  themeConfig: z.object({
    backgroundHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accentHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    textHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    mutedTextHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    borderHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    layoutVariant: z.enum(['sticker', 'tent', 'counter', 'poster', 'card']),
  }),
});

export const updateTemplateSchema = createTemplateSchema.partial();

export const updateBatchTemplateSchema = z.object({
  templateId: z.number().int().positive(),
});

export const upsertBusinessSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categorySlug: z.enum(BUSINESS_CATEGORIES),
  // Only shown for the "other" category, where the owner can name their own vertical.
  categoryCustomName: z.string().trim().max(60).nullable().optional(),
  branchName: z.string().trim().max(100).nullable().optional(),
  publicAddress: z.string().trim().max(240).nullable().optional(),
  openingHours: z.string().trim().max(120).nullable().optional(),
  contactPhone: z.string().trim().max(32).nullable().optional(),
  description: z.string().trim().max(320).nullable().optional(),
  logoUrl: z.string().trim().max(360_000).nullable().optional(),
  bannerUrl: z.string().trim().max(720_000).nullable().optional(),
  themePreset: z.enum(SMART_HUB_THEME_PRESETS).optional(),
  isPublished: z.boolean().optional(),
  preferredLanguages: z.array(z.enum(REVIEW_LANGUAGES)).min(1).max(5).optional(),
  monthlyAiQuota: z.number().int().min(0).max(50000).optional(),
  ownerUid: z.string().trim().min(1).optional(),
});

// Admins can also set up (or reset) the owner's login, and enable or disable a tenant.
export const adminCreateBusinessSchema = upsertBusinessSchema.extend({
  isActive: z.boolean().optional(),
  ownerLogin: ownerLoginSchema.optional(),
});

export const adminPatchBusinessSchema = adminCreateBusinessSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'At least one business field must be provided.');

export const adminBusinessLinksSchema = z.object({
  links: z.array(hubLinkInputSchema).max(25),
});

export const createBusinessLinkSchema = hubLinkInputSchema;

export const updateBusinessLinkSchema = z
  .object({
    linkType: z.enum(HUB_LINK_TYPES).optional(),
    label: z.string().trim().min(1).max(60).optional(),
    description: z.string().trim().max(120).nullable().optional(),
    destinationUrl: z.string().trim().min(4).max(2048).optional(),
    displayOrder: z.number().int().min(0).max(50).optional(),
    isEnabled: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided to update a link.'
  );

export const reorderBusinessLinksSchema = z.object({
  linkIds: z.array(z.number().int().positive()).min(1).max(50),
});

export const hubClickEventSchema = z.object({
  linkId: z.number().int().positive(),
});

export const createCategorySchema = z.object({
  slug: z.enum(BUSINESS_CATEGORIES),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(240),
  isActive: z.boolean().default(true),
});

export const createCategoryTagSchema = z.object({
  categoryId: z.number().int().positive(),
  tagKey: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9_]+$/),
  label: z.string().trim().min(2).max(60),
  sentiment: z.enum(TAG_SENTIMENTS),
  isCore: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export const updateCategoryTagSchema = z.object({
  label: z.string().trim().min(2).max(60).optional(),
  sentiment: z.enum(TAG_SENTIMENTS).optional(),
  isCore: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const createPromptTemplateSchema = z.object({
  categorySlug: z.enum(BUSINESS_CATEGORIES),
  systemPrompt: z.string().trim().min(20).max(4000),
  activate: z.boolean().default(true),
});

export const testPromptTemplateSchema = z.object({
  categorySlug: z.enum(BUSINESS_CATEGORIES),
  businessName: z.string().trim().min(2).max(120),
  rating: z.number().int().min(1).max(5),
  tagLabels: z.array(z.string().trim().min(1).max(60)).max(6),
  comments: z.string().trim().max(500).optional(),
  language: z.enum(REVIEW_LANGUAGES).default('en'),
  systemPromptOverride: z.string().trim().max(4000).optional(),
});

export const generateReviewSchema = z.object({
  publicCode: z.string().trim().min(4).max(32),
  sessionId: z.string().trim().min(8).max(80),
  idempotencyKey: z.string().trim().min(8).max(120),
  rating: z.number().int().min(1).max(5),
  tagIds: z.array(z.number().int().positive()).max(6).default([]),
  otherDetail: z.string().trim().max(120).optional(),
  comments: z.string().trim().max(500).optional(),
  language: z.enum(REVIEW_LANGUAGES).default('en'),
});

