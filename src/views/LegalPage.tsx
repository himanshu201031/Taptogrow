import Link from 'next/link';
import { ArrowUpRight, Mail, ShieldCheck } from 'lucide-react';

// ---------------------------------------------------------------------------
// Replace these two values with the live support inbox and the grievance
// officer's details before publishing. Nothing else on this page needs editing.
// ---------------------------------------------------------------------------
const CONTACT_EMAIL = 'support@premdivyan.dev';
const GRIEVANCE_OFFICER = 'FolioQR Legal Team';
const EFFECTIVE_DATE = '8 December 2026';

interface Clause {
  lead: string;
  body: string;
}

interface LegalSection {
  id: string;
  number: string;
  title: string;
  tag: string;
  intro?: string;
  clauses: Clause[];
}

const SECTIONS: readonly LegalSection[] = [
  {
    id: 'privacy',
    number: '01',
    title: 'How our AI review assistant works',
    tag: 'Privacy & user control',
    intro:
      'The assistant turns a customer’s own words into a readable draft. It never submits, publishes or posts anything.',
    clauses: [
      {
        lead: 'It assists genuine feedback only',
        body: 'The FolioQR AI assistant helps a real customer organise and express their authentic visit experience in clear words.',
      },
      {
        lead: 'The customer stays in control',
        body: 'Every AI-generated draft is optional and fully editable. The customer can change anything or write their own review before posting.',
      },
      {
        lead: 'Submission is personal',
        body: 'Reviews must be submitted directly by the customer, from their own personal device and their own personal Google account.',
      },
      {
        lead: 'No credential storage',
        body: 'FolioQR never asks for, stores, or uses anyone’s Google login credentials to post on their behalf. The draft is copied by the customer and pasted into Google themselves.',
      },
    ],
  },
  {
    id: 'rules',
    number: '02',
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
        body: 'FolioQR does not build features intended to create fake reviews, filter out negative feedback (known as “review gating”), or buy ratings with incentives.',
      },
    ],
  },
  {
    id: 'responsibility',
    number: '03',
    title: 'Business owner risk & responsibility',
    tag: 'What you agree to',
    intro:
      'If you turn on or use AI review features on FolioQR, the compliance and legal risk for how you use them belongs to you as the business owner.',
    clauses: [
      {
        lead: 'No fake or forced reviews',
        body: 'Only ask real customers for honest feedback. Never use fake accounts, bots, pressure tactics, or paid or discounted rewards in exchange for reviews.',
      },
      {
        lead: 'No shared store devices',
        body: 'Customers must post from their own phones and personal Google accounts — not from a shared shop tablet, counter device, or staff phone.',
      },
      {
        lead: 'No hiding bad reviews',
        body: 'You cannot filter out unhappy customers or route only good experiences to Google.',
      },
      {
        lead: 'We are not liable for your penalties',
        body: 'If Google suspends your listing, removes reviews, or consumer authorities fine you over how you use the tool, FolioQR is not responsible.',
      },
    ],
  },
  {
    id: 'platform',
    number: '04',
    title: 'Independent platform notice',
    tag: 'Not affiliated with Google',
    clauses: [
      {
        lead: 'An independent product',
        body: 'FolioQR is an independent software platform. It is not affiliated with, endorsed by, or sponsored by Google LLC.',
      },
      {
        lead: 'Trademarks belong to their owners',
        body: 'Google, Google Business Profile and Google Reviews are trademarks of Google LLC, used here only to describe what the product connects to.',
      },
    ],
  },
];

function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white"
    >
      <span className="flex size-8 items-center justify-center rounded-lg border border-[#68EF3F]/40 bg-[#121412]">
        <svg width="18" height="18" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="2.4" />
          <rect x="5" y="5" width="3" height="3" fill="#68EF3F" />
          <rect x="17" y="2" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="2.4" />
          <rect x="20" y="5" width="3" height="3" fill="#68EF3F" />
          <rect x="2" y="17" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="2.4" />
          <rect x="5" y="20" width="3" height="3" fill="#68EF3F" />
          <rect x="17" y="17" width="4" height="4" fill="#68EF3F" />
          <rect x="23" y="17" width="3" height="3" fill="currentColor" />
          <rect x="17" y="23" width="3" height="3" fill="currentColor" />
          <rect x="22" y="22" width="4" height="4" fill="#68EF3F" />
        </svg>
      </span>
      <span>
        Folio<span className="text-[#68EF3F]">QR</span>
      </span>
    </Link>
  );
}

export function LegalPage() {
  return (
    <div className="folio-root min-h-screen bg-black text-white antialiased">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-white/65 transition-colors hover:text-[#68EF3F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68EF3F]"
          >
            Back to site
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pt-14 pb-20">
        <p className="font-mono text-xs font-medium tracking-[0.18em] text-[#68EF3F] uppercase">
          Legal · Effective {EFFECTIVE_DATE}
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Terms &amp; Privacy Policy
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
          The rules that keep FolioQR reviews genuine — for customers, for business owners, and for
          Google. Read this before you print a review card or switch on the AI assistant.
        </p>

        <ul className="mt-8 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3">
          {[
            'Drafts are optional and editable',
            'Customers post from their own account',
            'No fake reviews, gating or paid ratings',
          ].map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-white/[0.09] bg-[#0D0D10] px-4 py-3 text-[13px] leading-5 text-white/70"
            >
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#68EF3F]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="On this page" className="lg:sticky lg:top-8 lg:self-start">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-white/55 uppercase">
              On this page
            </p>
            <ol className="mt-3 space-y-2 text-sm">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex gap-2.5 rounded-md py-1 text-white/65 transition-colors hover:text-[#68EF3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#68EF3F]"
                  >
                    <span className="font-mono text-xs leading-6 text-white/55 tabular-nums">
                      {section.number}
                    </span>
                    <span className="leading-6">{section.title}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#contact"
                  className="flex gap-2.5 rounded-md py-1 text-white/65 transition-colors hover:text-[#68EF3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#68EF3F]"
                >
                  <span className="font-mono text-xs leading-6 text-white/55 tabular-nums">05</span>
                  <span className="leading-6">Contact &amp; changes</span>
                </a>
              </li>
            </ol>
          </nav>

          <div className="space-y-10">
            {SECTIONS.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-8">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs font-medium text-[#68EF3F] tabular-nums">
                    {section.number}
                  </span>
                  <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {section.title}
                  </h2>
                </div>
                <p className="mt-1 text-xs font-medium tracking-wide text-white/55 uppercase">
                  {section.tag}
                </p>
                {section.intro && (
                  <p className="mt-4 text-sm leading-7 text-white/70 sm:text-[15px]">
                    {section.intro}
                  </p>
                )}

                <dl className="mt-5 divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D0D10]">
                  {section.clauses.map((clause) => (
                    <div key={clause.lead} className="px-5 py-4">
                      <dt className="text-sm font-semibold text-white">{clause.lead}</dt>
                      <dd className="mt-1 text-sm leading-6 text-white/65">{clause.body}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}

            <section id="contact" className="scroll-mt-8">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-xs font-medium text-[#68EF3F] tabular-nums">05</span>
                <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Contact &amp; changes
                </h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-white/70 sm:text-[15px]">
                Questions about this policy, a data request, or a complaint about how a business is
                using FolioQR? Write to us and we will respond within 30 days. We may update this
                page as the product changes — the effective date above always reflects the current
                version.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="group flex items-start gap-3 rounded-2xl border border-white/[0.09] bg-[#0D0D10] px-5 py-4 transition-colors hover:border-[#68EF3F]/40"
                >
                  <Mail className="mt-0.5 size-4 shrink-0 text-[#68EF3F]" aria-hidden="true" />
                  <span>
                    <span className="block text-[11px] font-semibold tracking-[0.14em] text-white/55 uppercase">
                      Support
                    </span>
                    <span className="mt-0.5 block text-sm font-medium text-white group-hover:text-[#68EF3F]">
                      {CONTACT_EMAIL}
                    </span>
                  </span>
                </a>
                <div className="rounded-2xl border border-white/[0.09] bg-[#0D0D10] px-5 py-4">
                  <span className="block text-[11px] font-semibold tracking-[0.14em] text-white/55 uppercase">
                    Grievance officer
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-white">
                    {GRIEVANCE_OFFICER}
                  </span>
                  <span className="mt-0.5 block text-xs text-white/55">Response within 30 days</span>
                </div>
              </div>
            </section>

            <p className="border-t border-white/[0.08] pt-6 text-sm text-white/55">
              One last thing, and it is the promise behind the product:{' '}
              <span className="font-medium text-white/80">
                every star rating is welcome.
              </span>{' '}
              Reviews only work when they are honest.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/[0.08]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-white/50 sm:flex-row">
          <span>© {new Date().getFullYear()} FolioQR. All rights reserved.</span>
          <nav aria-label="Legal navigation" className="flex items-center gap-4">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link href="/login" className="transition-colors hover:text-white">
              Sign in
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="text-white/65">Terms &amp; Privacy</span>
          </nav>
        </div>
      </footer>
    </div>
  );
}
