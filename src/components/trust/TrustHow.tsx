'use client';

import {
  ArrowRight,
  Facebook,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Store,
  ThumbsUp,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';

interface TrustHowProps {
  isSignedIn: boolean;
  workspacePath: string;
}

const STEPS = [
  {
    n: '01',
    title: 'Customise Your Stand',
    body: 'Choose a premium acrylic stand personalised with your business name, logo, brand colours, and design. Make it a natural fit for your reception, counter, or checkout area.',
  },
  {
    n: '02',
    title: 'We Connect Your Digital Links',
    body: 'We set up your stand with a unique QR code and NFC technology, linking customers to your Google Review page, Instagram, WhatsApp, Facebook, website, and other important business links.',
  },
  {
    n: '03',
    title: 'Display It at Your Business',
    body: 'Place your TapToGrow stand where customers naturally interact with your team—at hotel receptions, restaurant tables, salon counters, checkout desks, or billing counters.',
  },
  {
    n: '04',
    title: 'Customers Tap or Scan',
    body: 'Customers tap their compatible smartphone on the NFC area or scan the QR code using their phone camera. Your digital page opens, giving them easy access to your selected links.',
  },
  {
    n: '05',
    title: 'Connect, Share & Grow',
    body: 'Customers can leave honest Google reviews, follow your social media, explore your services, or contact your business. Make every customer interaction an opportunity to strengthen your online presence.',
  },
] as const;

const TRUST_BAR = [
  { label: 'Build Trust', icon: ShieldCheck },
  { label: 'Get More Reviews', icon: ThumbsUp },
  { label: 'Grow Your Business', icon: TrendingUp },
] as const;

function StepVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[18px] bg-[#EDEFEC]">
        <img
          src="/assets/taptogrow/how-01-stand.webp"
          alt="Premium black arch-shaped acrylic stand with a QR code and NFC tap icon on a marble reception counter"
          width={620}
          height={827}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
        />
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[18px] bg-[#EDEFEC]">
        <img
          src="/assets/taptogrow/how-02-tap.webp"
          alt="A customer holding a smartphone near a black acrylic stand with glowing NFC waves on a reception counter"
          width={620}
          height={827}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
        />
      </div>
    );
  }

  if (index === 2) {
    return (
      <div
        className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#EEF3EA,#E1EFE9)] p-4"
        style={{ containerType: 'inline-size' }}
      >
        <span aria-hidden="true" className="absolute -right-[18cqw] -top-[18cqw] size-[52cqw] rounded-full bg-[#E7FF25]/35" />
        <div
          className="relative w-[66%] rounded-[9cqw] bg-[#1C1C1C] p-[2.2cqw] shadow-[0_22px_36px_-20px_rgba(28,28,28,0.55)]"
          style={{ containerType: 'inline-size' }}
        >
          <div className="flex aspect-[9/18] w-full flex-col overflow-hidden rounded-[7cqw] bg-[#F9F9F9]">
            <div className="h-[20cqw] shrink-0 bg-[linear-gradient(135deg,#005840,#0F6B4E_55%,#2E7D32)]" />
            <div className="flex flex-1 flex-col px-[5.4cqw]">
              <span
                aria-hidden="true"
                className="-mt-[7cqw] grid size-[14cqw] shrink-0 place-items-center rounded-full border-[0.8cqw] border-[#F9F9F9] bg-[#F1E9D6] text-[#1C1C1C]"
              >
                <Store className="size-[6.2cqw]" aria-hidden="true" />
              </span>
              <p className="mt-[3cqw] text-[6.4cqw] font-semibold leading-tight tracking-[-0.02em] text-[#1C1C1C]">
                Business Name
              </p>
              <p className="mt-[1cqw] text-[4cqw] leading-snug text-[#5E5E5E]">Tap for reviews, menu and more.</p>
              <div className="mt-[4cqw] flex flex-col gap-[2.6cqw]">
                <span className="flex items-center justify-center gap-[2cqw] rounded-full bg-[#005840] py-[3.6cqw] text-[4.6cqw] font-semibold text-[#F9F9F9]">
                  <ThumbsUp className="size-[5cqw] text-[#E7FF25]" aria-hidden="true" />
                  Google Reviews
                </span>
                <span className="flex items-center justify-center gap-[2cqw] rounded-full border border-[#1C1C1C]/10 bg-white py-[3.6cqw] text-[4.6cqw] font-semibold text-[#1C1C1C]">
                  <Instagram className="size-[5cqw] text-[#005840]" aria-hidden="true" />
                  Instagram
                </span>
                <span className="flex items-center justify-center gap-[2cqw] rounded-full border border-[#1C1C1C]/10 bg-white py-[3.6cqw] text-[4.6cqw] font-semibold text-[#1C1C1C]">
                  <MessageCircle className="size-[5cqw] text-[#005840]" aria-hidden="true" />
                  WhatsApp
                </span>
                <span className="flex items-center justify-center gap-[2cqw] rounded-full border border-[#1C1C1C]/10 bg-white py-[3.6cqw] text-[4.6cqw] font-semibold text-[#1C1C1C]">
                  <UtensilsCrossed className="size-[5cqw] text-[#005840]" aria-hidden="true" />
                  Our Menu
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (index === 3) {
    return (
      <div
        className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[18px] bg-[linear-gradient(165deg,#F6F1E6,#EEF0E4)] p-4"
        style={{ containerType: 'inline-size' }}
      >
        <span aria-hidden="true" className="absolute -left-[16cqw] bottom-[6cqw] size-[46cqw] rounded-full bg-[#E7FF25]/30" />
        <div className="relative w-full rounded-[5.5cqw] border border-[#1C1C1C]/6 bg-white p-[6cqw] text-center shadow-[0_22px_40px_-24px_rgba(28,28,28,0.45)]">
          <span className="inline-flex items-center gap-[2.4cqw] rounded-full bg-[#005840] px-[5cqw] py-[3cqw] text-[5.2cqw] font-semibold text-[#F9F9F9]">
            <ThumbsUp className="size-[5.4cqw] text-[#E7FF25]" aria-hidden="true" />
            Google Reviews
          </span>
          <span aria-hidden="true" className="mt-[4cqw] flex items-center justify-center gap-[1.8cqw]">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span key={bar} className="h-[2.2cqw] w-[10cqw] rounded-full bg-[#E7FF25]" />
            ))}
          </span>
          <p className="mt-[3.4cqw] text-[4.4cqw] leading-snug text-[#5E5E5E]">&ldquo;Loved the stay. Easy to review!&rdquo;</p>
          <div className="mt-[5cqw] flex items-center justify-center gap-[3.4cqw]">
            <span className="grid size-[16cqw] place-items-center rounded-[4.4cqw] bg-[linear-gradient(135deg,#FCE4D2,#F1BDCD)] text-[#1C1C1C]">
              <Instagram className="size-[8cqw]" aria-hidden="true" />
            </span>
            <span className="grid size-[16cqw] place-items-center rounded-[4.4cqw] bg-[#DDE8FB] text-[#1C1C1C]">
              <Facebook className="size-[8cqw]" aria-hidden="true" />
            </span>
            <span className="grid size-[16cqw] place-items-center rounded-[4.4cqw] bg-[#DDF3E4] text-[#1C1C1C]">
              <MessageCircle className="size-[8cqw]" aria-hidden="true" />
            </span>
          </div>
          <span className="mt-[5cqw] inline-flex items-center gap-[1.8cqw] rounded-full bg-[#1C1C1C] px-[5.4cqw] py-[3cqw] text-[4.6cqw] font-semibold text-[#F9F9F9]">
            View Menu
            <ArrowRight className="size-[5cqw] text-[#E7FF25]" aria-hidden="true" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-[18px] bg-[linear-gradient(170deg,#F4F8E8,#E2EFE9)] p-4"
      style={{ containerType: 'inline-size' }}
    >
      <span aria-hidden="true" className="absolute -right-[14cqw] -top-[14cqw] size-[48cqw] rounded-full bg-[#E7FF25]/35" />
      <div className="relative flex h-[48%] items-end gap-[3.4cqw] px-[4cqw]">
        {[34, 48, 63, 80, 100].map((height, bar) => (
          <span
            key={bar}
            style={{ height: `${height}%` }}
            className={`flex-1 rounded-t-[2.6cqw] ${
              bar === 4 ? 'bg-[#E7FF25] ring-1 ring-[#005840]/15' : 'bg-[#005840]'
            } ${bar === 0 ? 'opacity-25' : bar === 1 ? 'opacity-40' : bar === 2 ? 'opacity-60' : 'opacity-85'}`}
          />
        ))}
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        fill="none"
        className="pointer-events-none absolute left-[8%] top-[12%] w-[72%] text-[#005840]"
      >
        <path d="M6 72C36 66 66 46 94 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M72 14H96V38" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="relative mt-auto inline-flex items-center justify-center gap-[2cqw] self-center rounded-full bg-[#141414] px-[4.6cqw] py-[2.6cqw] text-[4.4cqw] font-medium text-[#F9F9F9]">
        <TrendingUp className="size-[5cqw] text-[#E7FF25]" aria-hidden="true" />
        More Trust. More Growth.
      </span>
    </div>
  );
}

export function TrustHow({ isSignedIn, workspacePath }: TrustHowProps) {
  const ctaHref = isSignedIn ? workspacePath : '#get-started';

  return (
    <section id="how" className="relative overflow-hidden border-t border-[#E4E6E3] bg-[#F9F9F9] py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-0 h-[420px] w-[min(980px,120vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(231,255,37,0.18),rgba(231,255,37,0))]"
      />

      <div className="trust-wrap relative">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center" data-reveal>
          <p className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#005840] sm:gap-5">
            <span aria-hidden="true" className="h-px w-12 bg-gradient-to-r from-transparent to-[#005840]/45 sm:w-28" />
            <span className="rounded-full border border-[#005840]/20 bg-white px-4 py-2 shadow-[0_10px_24px_-18px_rgba(0,88,64,0.5)]">
              How it works
            </span>
            <span aria-hidden="true" className="h-px w-12 bg-gradient-to-l from-transparent to-[#005840]/45 sm:w-28" />
          </p>

          <h2 className="trust-h2 mt-5">
            One Stand.{' '}
            <span className="bg-gradient-to-r from-[#005840] to-[#2E7D32] bg-clip-text text-transparent">
              Every Connection.
            </span>
            <br />
            More Opportunities to Grow.
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Make it easier for customers to connect with your business. TapToGrow combines premium, customised NFC + QR
            stands with a digital experience that brings your Google Reviews, social media, and business links together.
          </p>
        </div>

        <div
          data-reveal
          className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 pt-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-10 sm:px-10 lg:mx-0 lg:mt-12 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-0"
        >
          {STEPS.map((step, index) => (
            <article
              key={step.n}
              className="group relative flex min-w-[78vw] snap-center flex-col rounded-[26px] border border-[#1C1C1C]/8 bg-white px-5 pb-5 pt-10 text-center shadow-[0_26px_60px_-46px_rgba(28,28,28,0.4)] transition-shadow duration-300 hover:shadow-[0_34px_70px_-40px_rgba(28,28,28,0.35)] sm:min-w-[272px] lg:min-w-0"
            >
              <span className="absolute left-1/2 top-0 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#005840] font-mono text-sm font-semibold text-[#E7FF25] ring-4 ring-[#F9F9F9] shadow-[0_12px_26px_-12px_rgba(0,88,64,0.6)]">
                {step.n}
              </span>

              <h3 className="min-h-[2.4em] text-lg font-medium leading-tight tracking-[-0.02em] text-[#1C1C1C] xl:text-xl">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[13px] leading-relaxed text-[#5E5E5E]">{step.body}</p>

              <div className="mt-5 flex flex-1 items-end">
                <StepVisual index={index} />
              </div>

              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute right-[-19px] top-1/2 z-20 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#1C1C1C]/8 bg-white text-[#005840] shadow-[0_10px_22px_-12px_rgba(28,28,28,0.45)] lg:flex"
                >
                  <ArrowRight className="size-4" />
                </span>
              )}
            </article>
          ))}
        </div>

        <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#5E5E5E]/70 lg:hidden">
          Swipe to see all steps
        </p>

        <div data-reveal className="mt-10 flex justify-center">
          <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-3 rounded-[28px] bg-[#141414] px-6 py-5 text-sm font-medium text-[#F9F9F9] sm:w-auto sm:flex-row sm:gap-0 sm:rounded-full sm:px-8">
            {TRUST_BAR.map((item, index) => {
              const Icon = item.icon;
              return (
                <span key={item.label} className="inline-flex items-center">
                  {index > 0 && (
                    <span aria-hidden="true" className="mx-5 hidden h-5 w-px bg-[#F9F9F9]/15 sm:block" />
                  )}
                  <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    <Icon className="size-4 text-[#E7FF25]" aria-hidden="true" />
                    {item.label}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div
          data-reveal
          className="mt-8 flex flex-col items-center justify-between gap-5 rounded-[28px] bg-[#141414] p-6 text-center text-[#F9F9F9] sm:p-8 lg:flex-row lg:text-left"
        >
          <div>
            <p className="text-xl font-medium leading-snug tracking-tight sm:text-2xl">Ready to Grow Your Business?</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#F9F9F9]/65">
              Give your customers a simpler way to discover, connect with, and review your business.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-3">
            <Link
              href={ctaHref}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#d6ee1b]"
            >
              Get Your Custom Stand
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href="#process"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#F9F9F9]/25 px-6 text-sm font-semibold text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/8"
            >
              Explore How It Works
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
