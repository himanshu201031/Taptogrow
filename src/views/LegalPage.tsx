import Link from 'next/link';
import { ArrowUpRight, FileText, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

// Set these in the build environment for production. Values in [brackets] are
// placeholders that must be replaced before launch.
const CONTACT_EMAIL = process.env.SUPPORT_EMAIL?.trim() || '[SUPPORT EMAIL ADDRESS]';
const LEGAL_NAME = process.env.LEGAL_BUSINESS_NAME?.trim() || '[BUSINESS LEGAL NAME]';
const BUSINESS_ADDRESS = process.env.LEGAL_BUSINESS_ADDRESS?.trim() || '[FULL BUSINESS ADDRESS, CITY, STATE, PIN CODE, INDIA]';
const BUSINESS_PHONE = process.env.LEGAL_BUSINESS_PHONE?.trim() || '[BUSINESS PHONE NUMBER]';
const GSTIN = process.env.LEGAL_GSTIN?.trim() || '[GSTIN, IF REGISTERED]';
const JURISDICTION = process.env.LEGAL_JURISDICTION?.trim() || '[CITY, STATE, INDIA]';
const GRIEVANCE_OFFICER = process.env.GRIEVANCE_OFFICER?.trim() || '[GRIEVANCE OFFICER NAME]';
const GRIEVANCE_ADDRESS = process.env.GRIEVANCE_OFFICER_ADDRESS?.trim() || '[GRIEVANCE OFFICER ADDRESS]';
const EFFECTIVE_DATE = '27 December 2026';

interface Clause {
  lead: string;
  body: string;
}

interface LegalSection {
  id: string;
  title: string;
  tag: string;
  intro?: string;
  clauses: Clause[];
}

interface LegalDoc {
  id: 'terms' | 'privacy';
  title: string;
  eyebrow: string;
  intro: string;
  highlights: readonly string[];
  sections: readonly LegalSection[];
  other: { href: string; label: string };
}

const TERMS: LegalDoc = {
  id: 'terms',
  title: 'Terms of Service',
  eyebrow: 'Terms of Service',
  intro:
    'These terms explain how orders, printing, delivery, returns, warranty and acceptable use work for Taptogrow stands and Smart Hub pages. Read them before you order or use the service.',
  highlights: ['Design is approved before print', 'Custom stands: refund and reprint rules apply', 'No fake reviews or review gating'],
  other: { href: '/privacy', label: 'Read our Privacy Policy' },
  sections: [
    {
      id: 'about',
      title: 'About these terms',
      tag: 'Who we are and what we provide',
      clauses: [
        {
          lead: 'Who we are',
          body: `Taptogrow is a business operated by ${LEGAL_NAME}, located at ${BUSINESS_ADDRESS}. You can write to us at ${CONTACT_EMAIL}.`,
        },
        {
          lead: 'What we provide',
          body: 'We design, print and deliver custom NFC + QR acrylic stands and printed review items. Each stand opens a branded Smart Hub page on the web, where a business can list links such as Google reviews, WhatsApp, menu, map and social media.',
        },
        {
          lead: 'Accepting these terms',
          body: 'By using this website, creating an account or placing an order, you agree to these terms. If you use Taptogrow for a business, you confirm that you are allowed to act for that business.',
        },
      ],
    },
    {
      id: 'rules',
      title: 'Rules we follow',
      tag: 'Google & Indian consumer standards',
      clauses: [
        {
          lead: 'Aligned with Google Business Profile rules',
          body: 'We design our workflows to support genuine customer reviews and to avoid spammy patterns or repetitive templates.',
        },
        {
          lead: 'Aligned with Indian consumer regulations',
          body: 'Our tool is structured to respect authenticity standards under the Consumer Protection Act, 2019 and IS 19000 guidelines.',
        },
        {
          lead: 'Zero tolerance for manipulation',
          body: 'Taptogrow does not build features intended to create fake reviews, filter out negative feedback (known as "review gating"), or buy ratings with incentives.',
        },
      ],
    },
    {
      id: 'independent',
      title: 'Independent platform notice',
      tag: 'Not affiliated with Google',
      clauses: [
        {
          lead: 'An independent product',
          body: 'Taptogrow is an independent product and is not affiliated with, endorsed by, or sponsored by Google LLC.',
        },
        {
          lead: 'Trademarks belong to their owners',
          body: 'Google, Google Business Profile and Google Reviews are trademarks of Google LLC, used here only to describe what the product connects to. WhatsApp, Instagram, Facebook, YouTube and LinkedIn are trademarks of their respective owners.',
        },
      ],
    },
    {
      id: 'responsibility',
      title: 'Business owner responsibility',
      tag: 'What you agree to',
      intro:
        'If you use Taptogrow review features, the compliance and legal risk for how you use them belongs to you as the business owner.',
      clauses: [
        {
          lead: 'No fake or forced reviews',
          body: 'Only ask real customers for honest feedback. Never use fake accounts, bots, pressure tactics, or paid or discounted rewards in exchange for reviews.',
        },
        {
          lead: 'No shared store devices',
          body: 'Customers must post from their own phones and personal accounts — not from a shared shop tablet, counter device, or staff phone.',
        },
        {
          lead: 'No hiding bad reviews',
          body: 'You cannot filter out unhappy customers or route only good experiences to Google.',
        },
        {
          lead: 'We are not liable for your penalties',
          body: 'If Google suspends your listing, removes reviews, or consumer authorities fine you over how you use the tool, Taptogrow is not responsible.',
        },
      ],
    },
    {
      id: 'orders',
      title: 'Orders, pricing and payment',
      tag: 'How to buy',
      clauses: [
        {
          lead: 'How orders are placed',
          body: 'Orders are confirmed by email or WhatsApp after we share a quote and you approve it. A quote is valid for [QUOTE VALIDITY PERIOD], unless we say otherwise. We may accept or refuse an order, for example if the design or content breaks these terms.',
        },
        {
          lead: 'Prices and taxes',
          body: 'Prices are in Indian Rupees (INR). Shipping charges and applicable taxes are extra unless the quote says they are included. The GSTIN shown above is used on invoices where applicable.',
        },
        {
          lead: 'Payment',
          body: 'We start work after we receive the agreed advance payment. The balance is due before dispatch, unless the quote says otherwise. We share an invoice with every order.',
        },
        {
          lead: 'Cancellation by you',
          body: 'You can cancel free of charge before you approve the design proof. After design approval, printing may already have started, so a cancellation may not be possible.',
        },
        {
          lead: 'Cancellation by us',
          body: 'If we cannot complete an order, we will tell you and refund the amount paid for the part we could not deliver.',
        },
      ],
    },
    {
      id: 'design-approval',
      title: 'Custom design approval',
      tag: 'Check before we print',
      clauses: [
        {
          lead: 'We send a proof first',
          body: 'Send us your logo, text, colours and links. We create a design proof and share it for your approval. Production starts only after you approve the proof in writing (email or WhatsApp).',
        },
        {
          lead: 'Check the details',
          body: 'Please check spelling, phone numbers, links, QR placement and logo quality before you approve. You are responsible for the content and rights to the logo, text and images you send us.',
        },
        {
          lead: 'Revisions',
          body: 'The quote lists the number of revisions included. Extra revision rounds may cost more.',
        },
        {
          lead: 'Print differences',
          body: 'Screens show colours differently from printed ink. Small differences in colour and finish between the proof and the final print are normal and are not defects.',
        },
      ],
    },
    {
      id: 'delivery',
      title: 'Delivery and risk',
      tag: 'Shipping',
      clauses: [
        {
          lead: 'Time and charges',
          body: 'Production and delivery times shown in a quote are estimates. Delivery may take longer during busy periods, festivals or due to courier delays. Shipping charges are shown in the quote.',
        },
        {
          lead: 'Risk of loss',
          body: 'The risk of loss or damage passes to you when the courier delivers the package to the address you gave us.',
        },
        {
          lead: 'Check the package on arrival',
          body: `Please check the package when it arrives. Report any damage or missing item within [NUMBER OF DAYS] days of delivery, with photos or a short video of the package and item. Late reports may not be accepted.`,
        },
        {
          lead: 'Wrong address',
          body: 'If a package is returned or lost because of an incorrect or incomplete address, extra shipping charges may apply.',
        },
      ],
    },
    {
      id: 'refunds',
      title: 'Returns, refunds and reprints',
      tag: 'Custom printed items',
      clauses: [
        {
          lead: 'Custom items are not returnable for change of mind',
          body: 'Stands and printed items are made to order. After you approve the design, you cannot return them for a change of mind or for small colour differences.',
        },
        {
          lead: 'When we replace or refund',
          body: `If your item arrives damaged, has a print defect, or is not what you approved, tell us within [NUMBER OF DAYS] days of delivery with photos. We will check it and, at our choice, reprint, repair, replace or refund the item.`,
        },
        {
          lead: 'How refunds are paid',
          body: `Approved refunds are paid to the original payment method within [NUMBER OF DAYS] working days after approval. Shipping charges are refunded only when the whole item is defective or wrong.`,
        },
        {
          lead: 'What is not covered',
          body: 'Damage after delivery, normal wear, a lost stand, or a stand whose QR code or NFC area has been covered, cut, bent or misused is not covered.',
        },
      ],
    },
    {
      id: 'warranty',
      title: 'Warranty and product limits',
      tag: 'How the stand works',
      clauses: [
        {
          lead: 'Warranty period',
          body: `We warranty the stand against manufacturing defects and for QR code and NFC readability for [WARRANTY PERIOD] from delivery. This does not cover damage, misuse, lost items or normal wear.`,
        },
        {
          lead: 'NFC and QR needs',
          body: 'NFC tapping needs a phone with NFC turned on and a compatible model. QR scanning needs a phone camera with enough light and a clean, uncovered code. We are not responsible for a customer phone that does not support NFC.',
        },
        {
          lead: 'The Smart Hub page',
          body: 'The printed QR and NFC link to a permanent Taptogrow web address. The page opens in the customer browser and needs a working internet connection.',
        },
        {
          lead: 'Third-party services',
          body: 'Links on your Smart Hub open services such as Google, WhatsApp, Instagram or your website. We do not control these services and are not responsible if they change, block, slow down or stop working.',
        },
        {
          lead: 'No guarantee of results',
          body: 'Taptogrow makes reviews and links easier to reach. We do not guarantee more reviews, better ratings, more sales or higher search rankings.',
        },
      ],
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable use',
      tag: 'Website and Smart Hub pages',
      clauses: [
        {
          lead: 'Allowed content',
          body: 'You may only put lawful business content on your Smart Hub page and in your stand design. You must have permission to use every logo, photo, font and text you upload.',
        },
        {
          lead: 'Not allowed',
          body: 'Do not use Taptogrow for illegal, adult, hateful, violent content, malware, phishing, spam, fake reviews, misleading claims, or content that breaks another person rights. Do not copy, resell or abuse QR codes that belong to another business.',
        },
        {
          lead: 'Enforcement',
          body: 'If content or use breaks these terms, we may remove the content, disable the page or stand link, or suspend the account. Where the law requires, we may also inform the authorities.',
        },
        {
          lead: 'No system abuse',
          body: 'Do not try to hack, overload, scrape or bypass the security, rate limits or login of the website or its APIs.',
        },
      ],
    },
    {
      id: 'accounts',
      title: 'Accounts and security',
      tag: 'Your login',
      clauses: [
        {
          lead: 'Correct details',
          body: 'Give true and complete details when you create an account. Keep your name, sign-in email and password up to date.',
        },
        {
          lead: 'Keep your password safe',
          body: 'Do not share your password. You are responsible for activity on your account until you tell us it was used without your permission.',
        },
        {
          lead: 'Business accounts',
          body: 'A business owner manages the shop page, links and box design. Only Taptogrow can create new stands and set up stock boxes.',
        },
        {
          lead: 'Suspension and closure',
          body: 'We may suspend or close an account that breaks these terms. You can ask us to close your account at any time. Closing an account does not remove printed stands already delivered.',
        },
      ],
    },
    {
      id: 'content-ip',
      title: 'Your content and our rights',
      tag: 'Intellectual property',
      clauses: [
        {
          lead: 'You keep your content',
          body: 'You keep ownership of the logo, photos, text and links you upload. You give us a limited licence to store, display, copy and print that content only to run your Smart Hub page, produce your stand and provide support.',
        },
        {
          lead: 'Our rights',
          body: 'Taptogrow owns the website, software, design tools, templates and code. You may not copy, resell or reuse them except as needed to use the service.',
        },
        {
          lead: 'Copyright complaints',
          body: `If you think content on a Taptogrow page breaks your copyright, write to ${CONTACT_EMAIL} with details of the work, the link to the page and your contact details. We will review it and may remove the content.`,
        },
      ],
    },
    {
      id: 'liability',
      title: 'Liability, indemnity and termination',
      tag: 'Limits of responsibility',
      clauses: [
        {
          lead: 'Service as provided',
          body: 'We work to keep the website and Smart Hub pages online and safe. The service is provided on an "as is" and "as available" basis. Nothing in these terms limits rights that Indian consumer law gives you and that cannot be limited.',
        },
        {
          lead: 'Limit of liability',
          body: `To the extent allowed by law, Taptogrow is not liable for indirect losses, lost profits, lost data or business loss. Our total liability for any claim is limited to [LIABILITY CAP AMOUNT] or the amount you paid us for the affected order, whichever is higher.`,
        },
        {
          lead: 'Your indemnity',
          body: 'You agree to protect Taptogrow from claims, losses or costs that come from content you upload, links you add, or your use of the service in a way that breaks these terms or the law.',
        },
        {
          lead: 'Termination',
          body: 'We may suspend or end the service or an account for breaches of these terms or for legal reasons. Where possible, we will give notice and time to export your links.',
        },
      ],
    },
    {
      id: 'law',
      title: 'Governing law and disputes',
      tag: 'Legal',
      clauses: [
        {
          lead: 'Indian law',
          body: 'These terms are governed by the laws of India.',
        },
        {
          lead: 'Courts',
          body: `The courts at ${JURISDICTION} have jurisdiction over disputes, unless Indian consumer law gives you the right to use another court.`,
        },
        {
          lead: 'Talk to us first',
          body: `If you have a complaint, write to ${CONTACT_EMAIL} first so we can try to fix it quickly.`,
        },
        {
          lead: 'Changes to these terms',
          body: 'We may update these terms when the product or the law changes. The effective date at the top shows the current version. Big changes that affect existing orders will be told to you by email.',
        },
      ],
    },
  ],
};

const PRIVACY: LegalDoc = {
  id: 'privacy',
  title: 'Privacy Policy',
  eyebrow: 'Privacy Policy',
  intro:
    'This policy explains what personal data Taptogrow collects, why we collect it, who we share it with, how long we keep it, and the choices and rights you have under India data protection law.',
  highlights: ['Analytics without personal tracking', 'No selling of personal data', 'Rights to access correct and delete your data'],
  other: { href: '/terms', label: 'Read our Terms of Service' },
  sections: [
    {
      id: 'scope',
      title: 'Who we are and what this covers',
      tag: 'Scope',
      clauses: [
        {
          lead: 'Data controller',
          body: `This website and the Taptogrow service are run by ${LEGAL_NAME}, located at ${BUSINESS_ADDRESS}. Write to us at ${CONTACT_EMAIL}.`,
        },
        {
          lead: 'What this policy covers',
          body: 'This policy applies to our website, dashboard, admin console and Smart Hub pages hosted by Taptogrow. It does not cover third-party websites or apps you open through a Smart Hub link, such as Google, WhatsApp or Instagram. Read their own privacy policies.',
        },
      ],
    },
    {
      id: 'data',
      title: 'Data we collect',
      tag: 'What we collect',
      clauses: [
        {
          lead: 'Account details',
          body: 'Your name, email address or phone number, and a password. Passwords are stored only as a one-way hash. If you use "Continue with Google", we receive your Google account ID, email address, name and profile picture.',
        },
        {
          lead: 'Shop and page content',
          body: 'Your business name, category, branch, public address, opening hours, contact phone, description, logo, cover or banner images, social links, page design choices and sticker images. Your shop page is public by design, so this content can be seen by anyone who visits it or scans your stand.',
        },
        {
          lead: 'Analytics',
          body: 'When someone scans a Taptogrow QR or taps an NFC stand, we record the time, the box, and a general device type (for example mobile or desktop). When a link on a Smart Hub page is clicked, we count the click. We use this to show scan and click totals. We do not store IP addresses, names or location with these analytics.',
        },
        {
          lead: 'Security and rate limiting',
          body: 'We use your IP address for a short time to apply rate limits and block abuse under the law. These records expire automatically.',
        },
        {
          lead: 'Messages and support',
          body: 'When you email or message us, we keep the message and your contact details so we can reply and handle the request.',
        },
        {
          lead: 'Admin audit logs',
          body: 'When an administrator changes an account, box or page, we keep a log of the action for security and support.',
        },
      ],
    },
    {
      id: 'use',
      title: 'How we use your data',
      tag: 'Purpose',
      clauses: [
        {
          lead: 'To run the service',
          body: 'We use your data to create your account, sign you in, host your Smart Hub page, show your links and design, and print and deliver your stand.',
        },
        {
          lead: 'To show analytics',
          body: 'We use scan and click events to show totals and simple charts in your dashboard and the admin console.',
        },
        {
          lead: 'To support and protect you',
          body: 'We use your contact details to answer questions, send order updates, and keep the service safe, such as limiting abuse and preventing fraud.',
        },
        {
          lead: 'To follow the law',
          body: 'We may use or keep data when the law requires it, or to answer a valid request from a court or authority.',
        },
      ],
    },
    {
      id: 'basis',
      title: 'Consent and legal basis',
      tag: 'Why processing is allowed',
      clauses: [
        {
          lead: 'Your consent',
          body: 'By creating an account, ordering a stand or using the Smart Hub features, you consent to us using your data as described here. You can withdraw consent at any time by writing to us, but we may then not be able to provide the service.',
        },
        {
          lead: 'Contract and legal use',
          body: 'We also process data where it is needed to fulfil an order or provide the service, and where the law allows or requires it under the Digital Personal Data Protection Act, 2023 and other rules.',
        },
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and local storage',
      tag: 'Browser storage',
      clauses: [
        {
          lead: 'Essential cookies',
          body: 'We set a session cookie (folioqr_session) to keep you signed in, a short-lived cookie (folioqr_oauth) to complete Google sign-in safely, and an admin return cookie while an administrator views another account. These are needed for the service to work.',
        },
        {
          lead: 'Local storage',
          body: 'The dashboard and admin console save your light or dark theme choice in your browser. This is not sent to us.',
        },
        {
          lead: 'No advertising cookies',
          body: 'We do not use advertising cookies, third-party tracking pixels or cross-site trackers. If we add optional analytics later, we will ask for your consent first and update this policy.',
        },
      ],
    },
    {
      id: 'sharing',
      title: 'Who we share data with',
      tag: 'Sharing',
      clauses: [
        {
          lead: 'Service providers',
          body: 'We use trusted companies to run the service. They may process data only on our instructions: Vercel (hosting), Neon (database), Cloudflare R2 or our chosen object storage provider (uploaded images), Google (sign-in), and Redis (rate limiting).',
        },
        {
          lead: 'Public page content',
          body: 'Your shop page content, such as business name, logo, banner, links and location, is shown to the public because the page is meant to be shared with customers.',
        },
        {
          lead: 'Legal and safety',
          body: 'We may share data if the law requires it, to answer a valid legal request, or to protect the rights, safety and security of Taptogrow, our users or the public.',
        },
        {
          lead: 'We do not sell data',
          body: 'We do not sell your personal data to anyone.',
        },
      ],
    },
    {
      id: 'retention',
      title: 'How long we keep data',
      tag: 'Retention',
      clauses: [
        {
          lead: 'Account and page data',
          body: 'We keep your account, shop and page data while your account is active. If you ask us to delete your account, we delete it within [NUMBER OF DAYS] days, except where the law or a pending dispute needs us to keep it.',
        },
        {
          lead: 'Analytics events',
          body: 'Raw scan events and link clicks are deleted automatically after 90 days by default (not less than 30 days). Lifetime scan and click totals stay on the box and link records.',
        },
        {
          lead: 'Backups and logs',
          body: 'Backups and security logs are kept for a limited time needed for recovery and safety.',
        },
      ],
    },
    {
      id: 'security',
      title: 'How we protect data',
      tag: 'Security',
      clauses: [
        {
          lead: 'Safeguards',
          body: 'Passwords are stored hashed. Session tokens are stored hashed in the database. Uploaded images are served through our own signed route instead of a public bucket. The site runs over HTTPS.',
        },
        {
          lead: 'Your part',
          body: 'No system is fully secure. Keep your password private, use a strong password, and tell us right away if you think someone else used your account.',
        },
      ],
    },
    {
      id: 'rights',
      title: 'Your rights',
      tag: 'What you can ask for',
      clauses: [
        {
          lead: 'Access and correction',
          body: 'You can ask for a copy of the personal data we hold about you, and ask us to correct data that is wrong or incomplete. You can update your name, photo, email and password yourself from your profile page.',
        },
        {
          lead: 'Deletion and withdrawal',
          body: 'You can ask us to delete your data or to withdraw consent. We will tell you what we can delete and what we must keep by law.',
        },
        {
          lead: 'Grievance redressal',
          body: `Write to our Grievance Officer (details below) first. If you are not satisfied, you may complain to the Data Protection Board of India under the Digital Personal Data Protection Act, 2023.`,
        },
        {
          lead: 'Response time',
          body: 'We respond to verified requests within 30 days, unless the law allows us longer.',
        },
      ],
    },
    {
      id: 'children',
      title: 'Children data',
      tag: 'Age limit',
      clauses: [
        {
          lead: 'Adults only',
          body: 'Taptogrow is meant for businesses and adults. We do not knowingly collect data from children under 18. If you think a child shared data with us, write to us and we will delete it.',
        },
      ],
    },
    {
      id: 'transfers',
      title: 'International transfers',
      tag: 'Servers outside India',
      clauses: [
        {
          lead: 'Where data is stored',
          body: 'Our service providers may store or process data on servers outside India. Where we transfer data, we take steps required by Indian law to protect it.',
        },
      ],
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      tag: 'Updates',
      clauses: [
        {
          lead: 'Updates',
          body: 'We may update this policy when the product or the law changes. The effective date at the top shows the current version. Big changes will be told to you by email or on the website before they start.',
        },
      ],
    },
  ],
};

const DOCS: Record<LegalDoc['id'], LegalDoc> = { terms: TERMS, privacy: PRIVACY };

function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#1C1C1C]"
    >
      <span className="flex size-9 items-center justify-center rounded-xl border border-[#1C1C1C]/10 bg-white">
        <img src="/logo-mark.png" alt="" width={24} height={24} className="size-6 object-contain" />
      </span>
      <span className="text-[#005840]">Taptogrow</span>
    </Link>
  );
}

function numberLabel(index: number) {
  return String(index + 1).padStart(2, '0');
}

function ContactBlock({ doc }: { doc: LegalDoc }) {
  const isPrivacy = doc.id === 'privacy';
  return (
    <section id="contact" className="scroll-mt-8">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-xs font-medium text-[#005840] tabular-nums">
          {numberLabel(doc.sections.length)}
        </span>
        <h2 className="font-display text-xl font-bold tracking-tight text-[#1C1C1C] sm:text-2xl">
          {isPrivacy ? 'Contact and grievance officer' : 'Contact and changes'}
        </h2>
      </div>
      <p className="mt-4 text-sm leading-7 text-[#1C1C1C]/70 sm:text-[15px]">
        {isPrivacy
          ? 'Questions about this policy, a data request, or a complaint about how a business is using Taptogrow? Write to us or to our Grievance Officer. We respond within 30 days. We may update this page as the product changes — the effective date above always shows the current version.'
          : 'Questions about these terms, a data request, or a complaint about how a business is using Taptogrow? Write to us and we will respond within 30 days. We may update this page as the product changes — the effective date above always reflects the current version.'}
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="group flex items-start gap-3 rounded-2xl border border-[#1C1C1C]/[0.09] bg-white px-5 py-4 transition-colors hover:border-[#005840]/40"
        >
          <Mail className="mt-0.5 size-4 shrink-0 text-[#005840]" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold tracking-[0.14em] text-[#1C1C1C]/55 uppercase">
              Support
            </span>
            <span className="mt-0.5 block break-words text-sm font-medium text-[#1C1C1C] group-hover:text-[#005840]">
              {CONTACT_EMAIL}
            </span>
          </span>
        </a>
        <div className="rounded-2xl border border-[#1C1C1C]/[0.09] bg-white px-5 py-4">
          <span className="block text-[11px] font-semibold tracking-[0.14em] text-[#1C1C1C]/55 uppercase">
            Grievance officer
          </span>
          <span className="mt-0.5 block break-words text-sm font-medium text-[#1C1C1C]">{GRIEVANCE_OFFICER}</span>
          <span className="mt-0.5 block break-words text-xs leading-5 text-[#1C1C1C]/55">{GRIEVANCE_ADDRESS}</span>
          <span className="mt-0.5 block text-xs text-[#1C1C1C]/55">Response within 30 days</span>
        </div>
      </div>
    </section>
  );
}

function BusinessDetailsCard() {
  return (
    <div className="mt-6 rounded-2xl border border-[#1C1C1C]/[0.09] bg-white px-5 py-4">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#1C1C1C]/55 uppercase">Business details</p>
      <dl className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#1C1C1C]/70 sm:grid-cols-2 sm:gap-x-6">
        <div>
          <dt className="text-xs text-[#1C1C1C]/50">Legal name</dt>
          <dd className="break-words font-medium text-[#1C1C1C]">{LEGAL_NAME}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#1C1C1C]/50">GSTIN</dt>
          <dd className="break-words font-medium text-[#1C1C1C]">{GSTIN}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-[#1C1C1C]/50">Address</dt>
          <dd className="flex items-start gap-1.5 break-words font-medium text-[#1C1C1C]">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#005840]" aria-hidden="true" />
            {BUSINESS_ADDRESS}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#1C1C1C]/50">Email</dt>
          <dd className="break-words font-medium text-[#1C1C1C]">{CONTACT_EMAIL}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#1C1C1C]/50">Phone</dt>
          <dd className="flex items-center gap-1.5 break-words font-medium text-[#1C1C1C]">
            <Phone className="size-3.5 shrink-0 text-[#005840]" aria-hidden="true" />
            {BUSINESS_PHONE}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function LegalPage({ page }: { page: LegalDoc['id'] }) {
  const doc = DOCS[page];

  return (
    <div className="folio-root min-h-screen bg-[#F9F9F9] text-[#1C1C1C] antialiased">
      <header className="border-b border-[#1C1C1C]/[0.08]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-[#1C1C1C]/65 transition-colors hover:text-[#005840] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005840]"
          >
            Back to site
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pt-12 pb-20 sm:px-6 sm:pt-14">
        <p className="font-mono text-xs font-medium tracking-[0.18em] text-[#005840] uppercase">
          Legal · {doc.eyebrow} · Effective {EFFECTIVE_DATE}
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#1C1C1C] sm:text-4xl lg:text-5xl">
          {doc.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#1C1C1C]/70 sm:text-lg">{doc.intro}</p>

        <ul className="mt-8 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3">
          {doc.highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-[#1C1C1C]/[0.09] bg-white px-4 py-3 text-[13px] leading-5 text-[#1C1C1C]/70"
            >
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#005840]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <BusinessDetailsCard />

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="On this page" className="lg:sticky lg:top-8 lg:self-start">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#1C1C1C]/55 uppercase">On this page</p>
            <ol className="mt-3 space-y-2 text-sm">
              {doc.sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex gap-2.5 rounded-md py-1 text-[#1C1C1C]/65 transition-colors hover:text-[#005840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005840]"
                  >
                    <span className="font-mono text-xs leading-6 text-[#1C1C1C]/55 tabular-nums">
                      {numberLabel(index)}
                    </span>
                    <span className="leading-6">{section.title}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#contact"
                  className="flex gap-2.5 rounded-md py-1 text-[#1C1C1C]/65 transition-colors hover:text-[#005840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005840]"
                >
                  <span className="font-mono text-xs leading-6 text-[#1C1C1C]/55 tabular-nums">
                    {numberLabel(doc.sections.length)}
                  </span>
                  <span className="leading-6">
                    {doc.id === 'privacy' ? 'Contact & grievance officer' : 'Contact & changes'}
                  </span>
                </a>
              </li>
            </ol>

            <Link
              href={doc.other.href}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#1C1C1C]/15 bg-white px-4 py-2 text-xs font-semibold text-[#005840] transition-colors hover:border-[#005840]/40"
            >
              <FileText className="size-3.5" aria-hidden="true" />
              {doc.other.label}
            </Link>
          </nav>

          <div className="min-w-0 space-y-10">
            {doc.sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-8">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs font-medium text-[#005840] tabular-nums">
                    {numberLabel(index)}
                  </span>
                  <h2 className="font-display text-xl font-bold tracking-tight text-[#1C1C1C] sm:text-2xl">
                    {section.title}
                  </h2>
                </div>
                <p className="mt-1 text-xs font-medium tracking-wide text-[#1C1C1C]/55 uppercase">{section.tag}</p>
                {section.intro && (
                  <p className="mt-4 text-sm leading-7 text-[#1C1C1C]/70 sm:text-[15px]">{section.intro}</p>
                )}

                <dl className="mt-5 divide-y divide-[#1C1C1C]/[0.08] overflow-hidden rounded-2xl border border-[#1C1C1C]/[0.08] bg-white">
                  {section.clauses.map((clause) => (
                    <div key={clause.lead} className="px-5 py-4">
                      <dt className="text-sm font-semibold text-[#1C1C1C]">{clause.lead}</dt>
                      <dd className="mt-1 break-words text-sm leading-6 text-[#1C1C1C]/65">{clause.body}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}

            <ContactBlock doc={doc} />

            <p className="border-t border-[#1C1C1C]/[0.08] pt-6 text-sm text-[#1C1C1C]/55">
              One last thing, and it is the promise behind the product:{' '}
              <span className="font-medium text-[#1C1C1C]/80">every star rating is welcome.</span> Reviews only work when
              they are honest.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1C1C1C]/[0.08]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-[#1C1C1C]/50 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} Taptogrow. All rights reserved.</span>
          <nav aria-label="Legal navigation" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/" className="transition-colors hover:text-[#1C1C1C]">
              Home
            </Link>
            <span aria-hidden="true" className="text-[#1C1C1C]/25">
              ·
            </span>
            <Link
              href="/terms"
              className={page === 'terms' ? 'text-[#1C1C1C]/80' : 'transition-colors hover:text-[#1C1C1C]'}
            >
              Terms of Service
            </Link>
            <span aria-hidden="true" className="text-[#1C1C1C]/25">
              ·
            </span>
            <Link
              href="/privacy"
              className={page === 'privacy' ? 'text-[#1C1C1C]/80' : 'transition-colors hover:text-[#1C1C1C]'}
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-[#1C1C1C]/25">
              ·
            </span>
            <Link href="/login" className="transition-colors hover:text-[#1C1C1C]">
              Sign in
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
