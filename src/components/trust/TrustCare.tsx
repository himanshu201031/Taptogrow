'use client';

import { ArrowRight, ArrowUpRight, Check, Mail } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { TrustMark } from './TrustNav.tsx';

const CAN_CHANGE = [
  'Google review link',
  'WhatsApp button',
  'Menu and offers',
  'Photos and logo',
  'Timings and map link',
  'Page design for a new season',
];

const CARE_STEPS = [
  {
    title: 'You tell us the change',
    body: 'Send us a message, or edit the page yourself in your dashboard.',
  },
  {
    title: 'We update it or you do',
    body: 'Tell us the change and our team updates the page. Your own edits go live as soon as you save them.',
  },
  {
    title: 'The printed QR stays the same',
    body: 'No new stand, no new print and no new QR code.',
  },
];

const CARE_INCLUDED = [
  'Edit your page and links yourself as often as you like.',
  'Our team answers questions by email.',
  'A change never needs a new stand or a new QR code.',
  'Lost or damaged stand? Ask us about a reprint.',
];

interface TrustCareProps {
  isSignedIn: boolean;
  workspacePath: string;
  supportEmail: string;
}

export function TrustCare({ isSignedIn, workspacePath, supportEmail }: TrustCareProps) {
  const dashboardHref = isSignedIn ? workspacePath : '/signup';
  const dashboardLabel = isSignedIn ? 'Open your dashboard' : 'Create your shop page';
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about Taptogrow Care')}`;

  return (
    <section id="care" className="border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap" data-reveal>
        <p className="trust-eyebrow">Taptogrow Care</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="trust-h2 max-w-2xl">
            Your stand stays.
            <br className="hidden sm:block" /> Your page keeps up.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            After the print, your box still works for you. Change a link, a photo or the design. The printed QR code never
            changes.
          </p>
        </div>
      </div>

      <div className="trust-wrap mt-10 grid gap-5 lg:grid-cols-2">
        <div
          data-reveal
          className="flex min-h-[420px] flex-col rounded-[32px] bg-[#005840] p-7 text-[#F9F9F9] sm:p-9"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">
            Change it yourself
          </p>
          <h3 className="mt-4 max-w-md text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl">
            One page. You edit it in minutes.
          </h3>
          <p className="mt-3 max-w-md text-base leading-relaxed text-[#F9F9F9]/70">
            Open your shop page and change any of these. No call, no reprint.
          </p>
          <ul className="mt-7 flex flex-1 flex-col justify-between gap-3">
            {CAN_CHANGE.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm font-medium text-[#F9F9F9] sm:text-base">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#E7FF25] text-[#1C1C1C]">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#E7FF25] underline decoration-[#E7FF25]/40 underline-offset-4 transition-colors hover:decoration-[#E7FF25]"
            >
              {dashboardLabel}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          data-reveal
          className="flex min-h-[420px] flex-col rounded-[32px] border border-[#E4E6E3] bg-white p-7 sm:p-9"
        >
          <div className="flex items-center gap-2 border-b border-[#E4E6E3] pb-4">
            <TrustMark className="size-6" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#005840]">
              Taptogrow Care
            </span>
          </div>
          <h3 className="mt-5 text-3xl font-medium leading-[1.05] tracking-[-0.03em] text-[#1C1C1C] sm:text-4xl">
            We help when you need it.
          </h3>

          <ol className="mt-6 grid gap-4">
            {CARE_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#E4F3EA] font-mono text-xs font-semibold text-[#005840]">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1C1C1C] sm:text-base">{step.title}</p>
                  <p className="mt-0.5 max-w-md text-sm leading-relaxed text-[#5E5E5E]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-7 border-t border-[#E4E6E3] pt-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#5E5E5E]">What is included</p>
            <ul className="mt-3 grid gap-2.5">
              {CARE_INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#1C1C1C]">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#E4F3EA] text-[#005840]">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto pt-8">
            <a
              href={mailto}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1C1C1C] px-6 text-sm font-semibold text-[#E7FF25] transition-colors hover:bg-[#005840]"
            >
              <Mail className="size-4" aria-hidden="true" />
              Ask the Care team
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: 'What is Taptogrow?',
    a: 'Taptogrow offers custom NFC + QR stands that connect customers to your Google Reviews, social media, website, menu, and more through one Smart Hub.',
  },
  {
    q: 'What is a Smart Hub?',
    a: "It's your personalised business page with your logo, banner, Google Reviews, social media, and all your important links in one place.",
  },
  {
    q: 'Can I customise my stand and update links later?',
    a: 'Yes. Personalise your stand with your logo, colours and design. You can update your Smart Hub links or page design later without replacing the printed QR code.',
  },
  {
    q: 'Will Taptogrow help me get more Google reviews?',
    a: "It makes your review link easier to access, helping customers leave feedback. Reviews and rankings aren't guaranteed.",
  },
  {
    q: 'Do my customers need an app to tap or scan?',
    a: 'No. Customers tap the NFC area with a compatible phone or scan the QR code with their phone camera. The Smart Hub opens in their browser — nothing to install.',
  },
  {
    q: 'Can I use my own logo, colours and design?',
    a: 'Yes. Share your logo, brand colours and preferred style. We design the layout, including the QR code and NFC tap badge, and you approve it before we produce the stand.',
  },
  {
    q: 'What if my stand is lost or damaged?',
    a: "Tell us and we'll help with a reprint. We'll confirm the replacement and delivery details with you.",
  },
  {
    q: 'How can I order a custom stand?',
    a: "Share your business details, logo, preferred design, and links. We'll discuss customisation, pricing, and delivery before confirming your order.",
  },
];

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export function TrustFaq({ supportEmail }: { supportEmail: string }) {
  const [openIndex, setOpenIndex] = useState(0);
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about Taptogrow')}`;

  return (
    <section id="faq" className="border-t border-[#E4E6E3] bg-[#F9F9F9] py-16 sm:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA).replace(/</g, '\\u003c') }}
      />
      <div className="trust-wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between" data-reveal>
          <div>
            <p className="trust-eyebrow">FAQ</p>
            <h2 className="trust-h2 mt-3">Frequently Asked Questions</h2>
          </div>
          <a
            href={mailto}
            className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full border border-[#1C1C1C]/15 bg-white px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:border-[#005840] hover:text-[#005840] sm:self-auto"
          >
            <Mail className="size-4 text-[#005840]" aria-hidden="true" />
            Contact our team
          </a>
        </div>

        {/* Accordion 05 style adapted to Taptogrow colours and FAQ content */}
        <div className="mx-auto mt-12 w-full max-w-5xl" data-reveal>
          {FAQS.map((item, index) => {
            const open = index === openIndex;
            const id = String(index + 1).padStart(2, '0');
            return (
              <div
                key={item.q}
                className="group/faq border-t border-[#E4E6E3] last:border-b"
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${id}`}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${id}`}
                    onClick={() => setOpenIndex(open ? -1 : index)}
                    className={`flex w-full cursor-pointer items-start gap-4 overflow-hidden pl-1 pr-2 text-left transition-[color,padding,margin] duration-300 ease-[cubic-bezier(.16,1,.3,1)] sm:gap-6 sm:pl-6 md:pl-12 ${
                      open
                        ? 'mb-0 pb-3 pt-6 text-[#005840] sm:pt-7'
                        : 'pb-5 pt-5 text-[#1C1C1C]/20 hover:text-[#1C1C1C]/55 sm:pb-6 sm:pt-6'
                    }`}
                  >
                    <span
                      className={`mt-1 shrink-0 font-mono text-xs font-semibold tracking-[0.16em] transition-colors duration-300 ${
                        open ? 'text-[#005840]' : 'text-[#1C1C1C]/30 group-hover/faq:text-[#005840]/70'
                      }`}
                    >
                      {id}
                    </span>
                    <span
                      className={`flex-1 text-balance text-2xl font-medium uppercase leading-[1.06] tracking-[-0.03em] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] sm:text-3xl md:text-[2.65rem] ${
                        open ? 'translate-y-0' : 'translate-y-1 group-hover/faq:translate-y-0'
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`mt-2 hidden h-1.5 w-1.5 shrink-0 rounded-full transition-all duration-300 sm:block ${
                        open
                          ? 'scale-125 bg-[#E7FF25] ring-2 ring-[#005840]'
                          : 'bg-[#1C1C1C]/15 group-hover/faq:bg-[#005840]/40'
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${id}`}
                  role="region"
                  aria-labelledby={`faq-button-${id}`}
                  aria-hidden={!open}
                  className="grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
                  style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0 }}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 pl-9 pr-4 text-base leading-relaxed text-[#5E5E5E] sm:pl-[4.75rem] md:pl-[6.25rem] md:text-lg">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
