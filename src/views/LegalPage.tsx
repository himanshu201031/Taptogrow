import Link from 'next/link';
import { ArrowUpRight, Mail, ShieldCheck } from 'lucide-react';

// Set these in the build environment for production. The fallbacks are only for previews.
const CONTACT_EMAIL = process.env.SUPPORT_EMAIL?.trim() || 'support@premdivyan.dev';
const GRIEVANCE_OFFICER = process.env.GRIEVANCE_OFFICER?.trim() || 'Taptogrow Legal Team';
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
        body: 'Taptogrow does not build features intended to create fake reviews, filter out negative feedback (known as “review gating”), or buy ratings with incentives.',
      },
    ],
  },
  {
    id: 'responsibility',
    number: '03',
    title: 'Business owner risk & responsibility',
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
        body: 'Customers must post from their own phones and personal Google accounts — not from a shared shop tablet, counter device, or staff phone.',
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
    id: 'platform',
    number: '04',
    title: 'Independent platform notice',
    tag: 'Not affiliated with Google',
    clauses: [
      {
        lead: 'An independent product',
        body: 'Taptogrow is an independent software platform. It is not affiliated with, endorsed by, or sponsored by Google LLC.',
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
      className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#1C1C1C]"
    >
      <span className="flex size-9 items-center justify-center rounded-xl border border-[#1C1C1C]/10 bg-white">
        <img src="/logo-mark.png" alt="" width={24} height={24} className="size-6 object-contain" />
      </span>
      <span>
        Trust <span className="text-[#005840]">to Grow</span>
      </span>
    </Link>
  );
}

export function LegalPage() {
  return (
    <div className="folio-root min-h-screen bg-[#F9F9F9] text-[#1C1C1C] antialiased">
      <header className="border-b border-[#1C1C1C]/[0.08]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5">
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

      <main className="mx-auto max-w-5xl px-6 pt-14 pb-20">
        <p className="font-mono text-xs font-medium tracking-[0.18em] text-[#005840] uppercase">
          Legal · Effective {EFFECTIVE_DATE}
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#1C1C1C] sm:text-4xl lg:text-5xl">
          Terms &amp; Privacy Policy
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#1C1C1C]/70 sm:text-lg">
          The rules that keep Taptogrow reviews genuine — for customers, for business owners, and for
          Google. Read this before you print a review card.
        </p>

        <ul className="mt-8 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3">
          {[
            'Drafts are optional and editable',
            'Customers post from their own account',
            'No fake reviews, gating or paid ratings',
          ].map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-[#1C1C1C]/[0.09] bg-white px-4 py-3 text-[13px] leading-5 text-[#1C1C1C]/70"
            >
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#005840]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="On this page" className="lg:sticky lg:top-8 lg:self-start">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#1C1C1C]/55 uppercase">
              On this page
            </p>
            <ol className="mt-3 space-y-2 text-sm">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex gap-2.5 rounded-md py-1 text-[#1C1C1C]/65 transition-colors hover:text-[#005840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005840]"
                  >
                    <span className="font-mono text-xs leading-6 text-[#1C1C1C]/55 tabular-nums">
                      {section.number}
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
                  <span className="font-mono text-xs leading-6 text-[#1C1C1C]/55 tabular-nums">05</span>
                  <span className="leading-6">Contact &amp; changes</span>
                </a>
              </li>
            </ol>
          </nav>

          <div className="space-y-10">
            {SECTIONS.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-8">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs font-medium text-[#005840] tabular-nums">
                    {section.number}
                  </span>
                  <h2 className="font-display text-xl font-bold tracking-tight text-[#1C1C1C] sm:text-2xl">
                    {section.title}
                  </h2>
                </div>
                <p className="mt-1 text-xs font-medium tracking-wide text-[#1C1C1C]/55 uppercase">
                  {section.tag}
                </p>
                {section.intro && (
                  <p className="mt-4 text-sm leading-7 text-[#1C1C1C]/70 sm:text-[15px]">
                    {section.intro}
                  </p>
                )}

                <dl className="mt-5 divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-[#1C1C1C]/[0.08] bg-white">
                  {section.clauses.map((clause) => (
                    <div key={clause.lead} className="px-5 py-4">
                      <dt className="text-sm font-semibold text-[#1C1C1C]">{clause.lead}</dt>
                      <dd className="mt-1 text-sm leading-6 text-[#1C1C1C]/65">{clause.body}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}

            <section id="contact" className="scroll-mt-8">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-xs font-medium text-[#005840] tabular-nums">05</span>
                <h2 className="font-display text-xl font-bold tracking-tight text-[#1C1C1C] sm:text-2xl">
                  Contact &amp; changes
                </h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-[#1C1C1C]/70 sm:text-[15px]">
                Questions about this policy, a data request, or a complaint about how a business is
                using Taptogrow? Write to us and we will respond within 30 days. We may update this
                page as the product changes — the effective date above always reflects the current
                version.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="group flex items-start gap-3 rounded-2xl border border-[#1C1C1C]/[0.09] bg-white px-5 py-4 transition-colors hover:border-[#005840]/40"
                >
                  <Mail className="mt-0.5 size-4 shrink-0 text-[#005840]" aria-hidden="true" />
                  <span>
                    <span className="block text-[11px] font-semibold tracking-[0.14em] text-[#1C1C1C]/55 uppercase">
                      Support
                    </span>
                    <span className="mt-0.5 block text-sm font-medium text-[#1C1C1C] group-hover:text-[#005840]">
                      {CONTACT_EMAIL}
                    </span>
                  </span>
                </a>
                <div className="rounded-2xl border border-[#1C1C1C]/[0.09] bg-white px-5 py-4">
                  <span className="block text-[11px] font-semibold tracking-[0.14em] text-[#1C1C1C]/55 uppercase">
                    Grievance officer
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-[#1C1C1C]">
                    {GRIEVANCE_OFFICER}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#1C1C1C]/55">Response within 30 days</span>
                </div>
              </div>
            </section>

            <p className="border-t border-[#1C1C1C]/[0.08] pt-6 text-sm text-[#1C1C1C]/55">
              One last thing, and it is the promise behind the product:{' '}
              <span className="font-medium text-[#1C1C1C]/80">
                every star rating is welcome.
              </span>{' '}
              Reviews only work when they are honest.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1C1C1C]/[0.08]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-[#1C1C1C]/50 sm:flex-row">
          <span>© {new Date().getFullYear()} Taptogrow. All rights reserved.</span>
          <nav aria-label="Legal navigation" className="flex items-center gap-4">
            <Link href="/" className="transition-colors hover:text-[#1C1C1C]">
              Home
            </Link>
            <span aria-hidden="true" className="text-[#1C1C1C]/25">
              ·
            </span>
            <Link href="/login" className="transition-colors hover:text-[#1C1C1C]">
              Sign in
            </Link>
            <span aria-hidden="true" className="text-[#1C1C1C]/25">
              ·
            </span>
            <span className="text-[#1C1C1C]/65">Terms &amp; Privacy</span>
          </nav>
        </div>
      </footer>
    </div>
  );
}
