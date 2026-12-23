'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Designs', href: '#bestsellers' },
  { label: 'Professions', href: '#professions' },
  { label: 'Process', href: '#process' },
  { label: 'Care', href: '#care' },
  { label: 'FAQ', href: '#faq' },
]

const MENU_LINKS = [
  { label: 'Designs', href: '#bestsellers' },
  { label: 'Print Gallery', href: '#print-gallery' },
  { label: 'Shop by Profession', href: '#professions' },
  { label: 'How It Works', href: '#how' },
  { label: 'Process', href: '#process' },
  { label: 'Care', href: '#care' },
  { label: 'FAQ', href: '#faq' },
]

export function TrustNav({ isSignedIn, workspacePath }: { isSignedIn: boolean; workspacePath: string }) {
  const [open, setOpen] = useState(false)
  const ctaHref = isSignedIn ? workspacePath : '/signup'
  const ctaLabel = isSignedIn ? 'Open workspace' : 'Create account'

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const ctx = gsap.context(() => {
      gsap.from('header', { y: -96, autoAlpha: 0, duration: 0.8, ease: 'power3.out', delay: 0.05 })
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let ctx: gsap.Context | undefined
    if (!reduce) {
      ctx = gsap.context(() => {
        gsap.from('[data-menu-item]', { y: 18, autoAlpha: 0, duration: 0.45, stagger: 0.055, ease: 'power3.out', delay: 0.12 })
      })
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      ctx?.revert()
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
      <header className="trust-dark pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center px-3" aria-label="Site navigation">
        <nav aria-label="Main" className="pointer-events-auto flex items-center" style={{ filter: 'drop-shadow(rgba(249,249,249,0.35) 0px 0px 0.6px) drop-shadow(rgba(0,0,0,0.18) 0px 12px 32px)' }}>
          <a href="/" aria-label="Taptogrow home" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1C1C1C] lg:h-16 lg:w-16">
            <img src="/logo-mark.png" alt="" width={36} height={36} className="size-8 object-contain brightness-0 invert lg:size-9" />
          </a>

          <span aria-hidden="true" className="nb-neck hidden min-[1024px]:block" />

          <div className="hidden min-[1024px]:flex items-center rounded-full border border-[#F9F9F9]/14 bg-[#1C1C1C] p-1">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="flex h-11 items-center rounded-full px-3 text-sm font-medium leading-none text-[#F9F9F9]/70 transition-colors duration-200 hover:bg-[#F9F9F9]/8 hover:text-[#F9F9F9] xl:px-4 xl:text-[15px]">
                {link.label}
              </a>
            ))}
          </div>

          <span aria-hidden="true" className="nb-neck hidden min-[1024px]:block" />

          <div className="flex min-[1024px]:hidden items-center rounded-full border border-[#F9F9F9]/14 bg-[#1C1C1C] px-4 py-2.5">
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="trust-mobile-menu" className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#F9F9F9]">
              <span>Menu</span>
              <Menu className="size-4" aria-hidden="true" />
            </button>
          </div>

          <span aria-hidden="true" className="nb-neck block min-[1024px]:hidden" />

          <div className="flex items-center rounded-full border border-[#F9F9F9]/14 bg-[#1C1C1C] p-1.5">
            <Link href={ctaHref} className="group/cta inline-flex shrink-0 items-stretch gap-1 no-underline">
              <span className="hidden h-11 items-center whitespace-nowrap rounded-full bg-[#E7FF25] px-4 text-sm font-semibold leading-none text-[#1C1C1C] shadow-[0_8px_28px_-8px_rgba(231,255,37,0.45)] transition-colors duration-200 group-hover/cta:bg-[#d6ee1b] sm:inline-flex">
                {ctaLabel}
              </span>
              <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#E7FF25] text-[#1C1C1C] shadow-[0_8px_28px_-8px_rgba(231,255,37,0.45)] transition-transform duration-200 group-hover/cta:translate-x-1">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </div>
        </nav>
      </header>

      {open && (
        <div id="trust-mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" className="trust-dark trust-menu fixed inset-0 z-[80] flex flex-col bg-[#1C1C1C] text-[#F9F9F9] lg:hidden">
          <div className="flex h-full flex-col overflow-y-auto px-6 pb-10 pt-5">
            <div className="flex items-center justify-between">
              <Link href="/" onClick={close} aria-label="Taptogrow home" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
                <TrustMark className="size-9" />
                <span>Taptogrow</span>
              </Link>
              <button type="button" onClick={close} aria-label="Close menu" className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#F9F9F9]/15 bg-[#F9F9F9]/5">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-10 flex flex-col">
              {MENU_LINKS.map((link, index) => (
                <a key={link.href} href={link.href} data-menu-item onClick={close} className="flex items-center justify-between border-b border-[#F9F9F9]/10 py-4 text-2xl font-medium tracking-tight sm:text-3xl">
                  <span>{link.label}</span>
                  <span className="font-mono text-xs text-[#E7FF25]">{String(index + 1).padStart(2, '0')}</span>
                </a>
              ))}
            </nav>

            <div className="mt-8 flex flex-col gap-3" data-menu-item>
              <Link href={ctaHref} onClick={close} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#E7FF25] px-6 text-base font-semibold text-[#1C1C1C]">
                {ctaLabel}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              {!isSignedIn && (
                <Link href="/login" onClick={close} className="inline-flex h-12 items-center justify-center rounded-full border border-[#F9F9F9]/20 px-6 text-base font-medium">
                  Sign in
                </Link>
              )}
            </div>

            <p className="mt-auto pt-10 font-mono text-xs uppercase tracking-[0.2em] text-[#F9F9F9]/40">One tap. Every link.</p>
          </div>
        </div>
      )}

    </>
  )
}

export function TrustMark({ className = 'size-8' }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[28%] border border-[#1C1C1C]/10 bg-white shadow-[0_1px_3px_rgba(28,28,28,0.12)] ${className}`}>
      <img src="/logo-mark.png" alt="" width={512} height={512} className="size-[82%] object-contain" />
    </span>
  )
}
