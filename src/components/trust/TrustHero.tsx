'use client'

import { gsap } from 'gsap'
import { ArrowRight, Nfc, Star } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

const HERO_FAN = [
  {
    src: '/assets/print-gallery/review-social-follow-poster.webp',
    alt: 'Black Google review and social follow poster with a QR code',
    rot: -9,
    y: 26,
    z: 1,
  },
  {
    src: '/assets/print-gallery/review-card-black-desk.webp',
    alt: 'Black and gold Google review NFC card on a wooden desk',
    rot: -4.5,
    y: 10,
    z: 2,
  },
  {
    src: '/assets/print-gallery/review-nfc-qr-poster.webp',
    alt: 'Black Google review poster with NFC tap badge and QR code',
    rot: 0,
    y: 0,
    z: 5,
    center: true,
  },
  {
    src: '/assets/print-gallery/review-card-white-desk.webp',
    alt: 'White Google review NFC card with QR code on a wooden desk',
    rot: 4.5,
    y: 10,
    z: 2,
  },
  {
    src: '/assets/print-gallery/review-card-black-flat.webp',
    alt: 'Flat print layout of the black and gold review NFC card',
    rot: 9,
    y: 26,
    z: 1,
  },
]

const TRADES = [
  'Restaurants',
  'Cafes',
  'Salons',
  'Spas',
  'Clinics',
  'Dentists',
  'Gyms',
  'Jewellers',
  'Boutiques',
  'Hotels',
  'Mobile shops',
  'Home decor',
]

const TYPE_PHRASE = 'Google reviews.'

interface TrustHeroProps {
  isSignedIn: boolean
  workspacePath: string
}

export function TrustHero({ isSignedIn, workspacePath }: TrustHeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const highlightRef = useRef<HTMLSpanElement>(null)
  const ctaHref = isSignedIn ? workspacePath : '/signup'

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const mm = gsap.matchMedia(sectionRef)

    const playIntro = (mobile: boolean) => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: mobile ? 0.06 : 0.12 })
      const lineDuration = mobile ? 0.72 : 0.95
      const lineStagger = mobile ? 0.08 : 0.1
      const lineYPercent = mobile ? 108 : 112
      const subY = mobile ? 12 : 18
      const subDuration = mobile ? 0.55 : 0.7
      const ctaY = mobile ? 14 : 18
      const ctaDuration = mobile ? 0.5 : 0.6
      const cardY = mobile ? 54 : 90
      const cardDuration = mobile ? 0.85 : 1.05
      const cardScale = mobile ? 0.88 : 1

      tl.from('[data-hero-line]', { yPercent: lineYPercent, duration: lineDuration, stagger: lineStagger }, 0.04)
        .from('[data-hero-sub]', { y: subY, autoAlpha: 0, duration: subDuration }, mobile ? 0.3 : 0.45)
        .from('[data-hero-cta]', { y: ctaY, scale: cardScale, autoAlpha: 0, duration: ctaDuration, stagger: mobile ? 0.07 : 0.08 }, mobile ? 0.38 : 0.55)
        .from('[data-hero-note]', { autoAlpha: 0, duration: mobile ? 0.45 : 0.6 }, mobile ? 0.52 : 0.75)
        .from('[data-fan-card]', { y: cardY, scale: cardScale, autoAlpha: 0, duration: cardDuration, stagger: 0.06, ease: 'power3.out' }, mobile ? 0.34 : 0.55)

      if (!mobile) {
        tl.from('[data-hero-chip]', { y: 16, autoAlpha: 0, scale: 0.92, duration: 0.6, stagger: 0.1 }, 0.85)
      }

      const chars = gsap.utils.toArray<HTMLElement>('[data-type-char]')
      if (chars.length && highlightRef.current) {
        gsap.set(chars, { autoAlpha: 0 })
        gsap
          .timeline({ delay: mobile ? 0.5 : 0.8 })
          .to(chars, { autoAlpha: 1, duration: 0.01, stagger: mobile ? 0.04 : 0.05, ease: 'steps(1)' })
          .fromTo(highlightRef.current, { scaleX: 0 }, { scaleX: 1, duration: mobile ? 0.4 : 0.5, ease: 'power2.out' }, '-=0.12')
      }
    }

    mm.add('(max-width: 639px)', () => {
      playIntro(true)
      gsap.to('[data-fan-card]', {
        y: -7,
        duration: 2.1,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.18, from: 'center' },
        delay: 1.5,
      })
    })
    mm.add('(min-width: 640px)', () => {
      playIntro(false)
    })

    return () => mm.revert()
  }, [])

  return (
    <section ref={sectionRef} id="top" aria-labelledby="trust-hero-title" className="relative isolate overflow-x-clip pb-8 pt-10 sm:pt-14 lg:pt-16">
      <div aria-hidden="true" className="trust-hero-glow pointer-events-none absolute left-1/2 top-[-240px] -z-10 h-[560px] w-[min(1040px,118vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(231,255,37,0.32),rgba(231,255,37,0))] blur-2xl" />

      <div className="trust-wrap flex flex-col items-center text-center">
        <h1 id="trust-hero-title" aria-label="From your counter to Google reviews." className="trust-h1 mt-6 max-w-[1120px] text-[#1C1C1C]">
          <span className="block overflow-hidden pb-1">
            <span data-hero-line className="block">
              From your counter
            </span>
          </span>
          <span className="block overflow-hidden pb-2">
            <span data-hero-line className="block">
              to{' '}
              <span className="relative inline-block whitespace-nowrap align-baseline">
                <span ref={highlightRef} aria-hidden="true" className="absolute inset-x-[-0.04em] bottom-[0.02em] top-[0.22em] origin-left rounded-sm bg-gradient-to-r from-[#E7FF25]/0 to-[#E7FF25]/65" />
                <span aria-hidden="true" className="relative bg-gradient-to-r from-[#005840] to-[#2E7D32] bg-clip-text text-transparent">
                  {Array.from(TYPE_PHRASE).map((ch, index) => (
                    <span key={`${ch}-${index}`} data-type-char className="trust-char inline-block">
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
                <span aria-hidden="true" className="trust-caret" />
              </span>
            </span>
          </span>
        </h1>

        <p data-hero-sub className="mt-6 max-w-2xl text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
          One printed box holds one permanent QR code and one NFC tap point. It opens your shop page with Google reviews,
          WhatsApp, menu, maps and social links. Edit it anytime without a reprint.
        </p>

        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <Link data-hero-cta href={ctaHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] shadow-[0_10px_30px_-10px_rgba(231,255,37,0.75)] transition-colors duration-200 hover:bg-[#d6ee1b] sm:h-13 sm:px-7 sm:text-[15px]">
            {isSignedIn ? 'Open your workspace' : 'Create your shop page'}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a data-hero-cta href="#bestsellers" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#1C1C1C]/15 bg-white px-6 text-sm font-semibold text-[#1C1C1C] transition-colors duration-200 hover:border-[#1C1C1C]/40 sm:h-13 sm:px-7 sm:text-[15px]">
            See the designs
          </a>
        </div>

        <p data-hero-note className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-[#5E5E5E]">
          <span className="inline-flex items-center gap-0.5 text-[#005840]" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((star) => (
              <Star key={star} className="size-3.5 fill-current" />
            ))}
          </span>
          <span>Works with any phone camera. No app needed.</span>
        </p>

        <div data-hero-fan className="relative mt-10 flex w-full items-start justify-center sm:mt-14">
          {HERO_FAN.map((card) => (
            <div key={card.src} className="relative -mx-1 w-[21vw] max-w-[196px] shrink-0 sm:-mx-1.5" style={{ zIndex: card.z, transform: `translateY(${card.y}px) rotate(${card.rot}deg)` }}>
              <div data-fan-card className="aspect-square overflow-hidden rounded-[16px] border border-[#1C1C1C]/10 bg-white shadow-[0_30px_60px_-24px_rgba(28,28,28,0.38)] sm:rounded-[22px]">
                <img src={card.src} alt={card.alt} width={1024} height={1024} loading="eager" decoding="async" fetchPriority={card.center ? 'high' : 'auto'} className="h-full w-full object-cover" />
              </div>
            </div>
          ))}

          <div data-hero-chip className="absolute left-[2%] top-[12%] z-10 hidden items-center gap-2.5 rounded-2xl border border-[#1C1C1C]/8 bg-white/95 px-3.5 py-2.5 text-left shadow-[0_18px_40px_-18px_rgba(28,28,28,0.35)] backdrop-blur md:flex">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#005840] text-[#E7FF25]">
              <Nfc className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-semibold text-[#1C1C1C]">NFC tap</span>
              <span className="block text-[11px] text-[#5E5E5E]">or scan the QR</span>
            </span>
          </div>
          <div data-hero-chip className="absolute right-[2%] top-[26%] z-10 hidden items-center gap-2.5 rounded-2xl border border-[#1C1C1C]/8 bg-white/95 px-3.5 py-2.5 text-left shadow-[0_18px_40px_-18px_rgba(28,28,28,0.35)] backdrop-blur md:flex">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E7FF25] text-[#1C1C1C]">
              <Star className="size-4 fill-current" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-semibold text-[#1C1C1C]">One tap</span>
              <span className="block text-[11px] text-[#5E5E5E]">opens Google reviews</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-10 border-y border-[#E4E6E3] py-6 sm:mt-14">
        <p className="px-5 text-center font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#5E5E5E]">
          For every kind of local shop
        </p>
        <div className="trust-marquee relative mt-4 overflow-hidden">
          <div className="trust-marquee-track flex w-max items-center">
            {[0, 1].map((dup) => (
              <div key={dup} aria-hidden={dup === 1} className="flex items-center">
                {TRADES.map((trade) => (
                  <span key={trade} className="flex items-center gap-6 pr-6 text-lg font-medium tracking-tight text-[#3B3F3C] sm:gap-8 sm:pr-8 sm:text-2xl">
                    {trade}
                    <span className="size-1.5 rounded-full bg-[#E7FF25] ring-1 ring-[#005840]/25 sm:size-2" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
