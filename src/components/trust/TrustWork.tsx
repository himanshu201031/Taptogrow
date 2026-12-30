'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';

// Original pixel widths of the print-gallery images. Small variants (-420, -640) sit beside each file.
const GALLERY_WIDTHS: Record<string, number> = {
  '/assets/print-gallery/customized-qr-nfc-stands.webp': 960,
  '/assets/print-gallery/review-social-follow-poster.webp': 720,
  '/assets/print-gallery/review-nfc-qr-poster.webp': 720,
  '/assets/print-gallery/glossy-google-review-social-signage.webp': 836,
  '/assets/print-gallery/google-review-and-social-links-standee.webp': 1254,
  '/assets/print-gallery/modern-multicolour-feedback-review-card.webp': 1254,
  '/assets/print-gallery/monochrome-google-review-qr-stand.webp': 836,
  '/assets/print-gallery/review-connect-experience-card.webp': 1254,
  '/assets/print-gallery/share-your-experience-nfc-card.webp': 1254,
  '/assets/print-gallery/share-your-experience-qr-sign.webp': 1254,
  '/assets/print-gallery/tap-to-review-and-connect.webp': 1254,
  '/assets/print-gallery/tap-review-and-connect.webp': 1254,
  '/assets/print-gallery/image.webp': 1000,
};

export function printGallerySrcSet(src: string) {
  const full = GALLERY_WIDTHS[src];
  if (!full) return undefined;
  const base = src.replace(/\.webp$/, '');
  const parts: string[] = [];
  if (full > 420) parts.push(`${base}-420.webp 420w`);
  if (full > 640) parts.push(`${base}-640.webp 640w`);
  parts.push(`${src} ${full}w`);
  return parts.join(', ');
}

function DeferredImage({
  src,
  srcSet,
  sizes,
  alt,
  width,
  height,
  className,
}: {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  width: number;
  height: number;
  className: string;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;
    const image = imageRef.current;
    if (!image) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(image);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <img
      ref={imageRef}
      src={shouldLoad ? src : undefined}
      srcSet={shouldLoad ? srcSet : undefined}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

interface BestsellerItem {
  rank: string;
  title: string;
  caption: string;
  tags: readonly string[];
  src: string;
  alt: string;
  tint: string;
  fit?: 'cover' | 'contain';
}

const BESTSELLERS: readonly BestsellerItem[] = [
  {
    rank: '01',
    title: 'Customised QR NFC Stand',
    caption: 'Custom shape, colours and branding for every type of business.',
    tags: ['Custom design', 'NFC + QR'],
    src: '/assets/print-gallery/customized-qr-nfc-stands.webp',
    alt: 'Ten custom-shaped Taptogrow NFC and QR stands for a fashion boutique, optical store, restaurant, coffee shop, bakery, beauty salon, gaming studio, gym, real estate and pet care',
    tint: '#E9E1D3',
  },
  {
    rank: '02',
    title: 'Google Review + Social Follow',
    caption: 'Reviews and social icons together on one poster.',
    tags: ['Poster', 'Reviews + socials'],
    src: '/assets/print-gallery/review-social-follow-poster.webp',
    alt: 'Black Google review and social follow poster with Instagram, WhatsApp and Facebook icons and a QR code',
    tint: '#141414',
    fit: 'contain',
  },
];

interface GalleryItem {
  src: string;
  alt: string;
  title: string;
}

const GALLERY: readonly GalleryItem[] = [
  {
    src: '/assets/print-gallery/review-nfc-qr-poster.webp',
    alt: 'Black Google review poster with NFC tap badge and QR code',
    title: 'Review NFC + QR Poster',
  },
  {
    src: '/assets/print-gallery/review-social-follow-poster.webp',
    alt: 'Black Google review and social follow poster with review and social icons and a QR code',
    title: 'Review + Social Follow',
  },
  {
    src: '/assets/print-gallery/glossy-google-review-social-signage.webp',
    alt: 'Glossy Google review social signage',
    title: 'Glossy Review Signage',
  },
  {
    src: '/assets/print-gallery/google-review-and-social-links-standee.webp',
    alt: 'Google review and social links standee',
    title: 'Review Standee',
  },
  {
    src: '/assets/print-gallery/modern-multicolour-feedback-review-card.webp',
    alt: 'Modern multicolour feedback review card',
    title: 'Multicolour Feedback Card',
  },
  {
    src: '/assets/print-gallery/monochrome-google-review-qr-stand.webp',
    alt: 'Monochrome Google review QR stand',
    title: 'Monochrome QR Stand',
  },
  {
    src: '/assets/print-gallery/review-connect-experience-card.webp',
    alt: 'Review and connect experience card',
    title: 'Review & Connect Card',
  },
  {
    src: '/assets/print-gallery/share-your-experience-nfc-card.webp',
    alt: 'Share your experience NFC card',
    title: 'Share Experience NFC Card',
  },
  {
    src: '/assets/print-gallery/share-your-experience-qr-sign.webp',
    alt: 'Share your experience QR sign',
    title: 'Share Experience QR Sign',
  },
  {
    src: '/assets/print-gallery/tap-to-review-and-connect.webp',
    alt: 'Tap to review and connect',
    title: 'Tap to Review',
  },
  {
    src: '/assets/print-gallery/tap-review-and-connect.webp',
    alt: 'Tap, review and connect',
    title: 'Tap, Review, Connect',
  },
  {
    src: '/assets/print-gallery/image.webp',
    alt: 'Taptogrow product shot',
    title: 'Taptogrow Product',
  },
];

const PRINT_SHOTS = {
  reviewPoster: { src: '/assets/print-gallery/review-nfc-qr-poster.webp', bg: '#141414' },
  socialPoster: { src: '/assets/print-gallery/review-social-follow-poster.webp', bg: '#1C1C1C' },
  qrStand: { src: '/assets/print-gallery/monochrome-google-review-qr-stand.webp', bg: '#EDEFEC' },
  customStands: { src: '/assets/print-gallery/customized-qr-nfc-stands.webp', bg: '#E9E1D3' },
  standee: { src: '/assets/print-gallery/google-review-and-social-links-standee.webp', bg: '#EDEFEC' },
  signage: { src: '/assets/print-gallery/glossy-google-review-social-signage.webp', bg: '#EDEFEC' },
} as const;

type PrintShotKey = keyof typeof PRINT_SHOTS;

interface Profession {
  name: string;
  line: string;
  files: readonly [PrintShotKey, PrintShotKey, PrintShotKey];
}

const PROFESSIONS: readonly Profession[] = [
  {
    name: 'Restaurants & Cafes',
    line: 'Menu, Google reviews and WhatsApp on one tap.',
    files: ['reviewPoster', 'customStands', 'socialPoster'],
  },
  {
    name: 'Salons & Spas',
    line: 'Reviews and booking links right on the counter.',
    files: ['socialPoster', 'standee', 'customStands'],
  },
  {
    name: 'Dental & Clinics',
    line: 'Patients tap to leave a review or call the clinic.',
    files: ['qrStand', 'reviewPoster', 'socialPoster'],
  },
  {
    name: 'Gyms & Studios',
    line: 'Member reviews and class links in one place.',
    files: ['customStands', 'reviewPoster', 'standee'],
  },
  {
    name: 'Jewellers',
    line: 'Reviews, social links and store details.',
    files: ['signage', 'socialPoster', 'qrStand'],
  },
  {
    name: 'Boutiques & Clothing',
    line: 'New arrivals and Instagram from one code.',
    files: ['socialPoster', 'customStands', 'signage'],
  },
  {
    name: 'Hotels & Banquets',
    line: 'Reviews, room details and map directions.',
    files: ['reviewPoster', 'standee', 'qrStand'],
  },
  {
    name: 'Electronics & Mobile',
    line: 'Payment, support and review links together.',
    files: ['qrStand', 'customStands', 'socialPoster'],
  },
];

const FOLDER_COLORS = [
  { panel: '#DDF3E4', back: '#BFE3CD' },
  { panel: '#DDE8FB', back: '#BFD1F1' },
  { panel: '#FCE4D2', back: '#F2C9AA' },
  { panel: '#EDE0FB', back: '#D6C0EF' },
  { panel: '#FBF3C9', back: '#EFE096' },
  { panel: '#FBDDE5', back: '#F1BDCD' },
  { panel: '#D6F2F0', back: '#AFDFDC' },
  { panel: '#F3E7D5', back: '#E1CFB2' },
];

const FOLDER_OUTLINE_WIDE =
  'M40 0H300C336 0 354 18 376 40C398 62 420 80 456 80H680C702 80 720 98 720 120V400C720 422 702 440 680 440H40C18 440 0 422 0 400V40C0 18 18 0 40 0Z';
const FOLDER_OUTLINE_TALL =
  'M44 0H360C400 0 420 20 444 46C468 72 494 96 536 96H796C820 96 840 116 840 140V616C840 640 820 660 796 660H44C20 660 0 640 0 616V44C0 20 20 0 44 0Z';

export function TrustBestsellers() {
  return (
    <section id="bestsellers" className="py-16 sm:py-24">
      <div className="trust-wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl" data-reveal="left">
            <p className="trust-eyebrow">Selected designs</p>
            <h2 className="trust-h2 mt-3">Real designs for real counters.</h2>
            <p className="mt-4 text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
              Every design holds one permanent QR code and one NFC tap point, and both open the same shop page.
            </p>
          </div>
          <a
            href="#print-gallery"
            data-reveal="right"
            className="group/all inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-base font-semibold text-[#1C1C1C] sm:self-auto"
          >
            <span className="relative">
              View print gallery
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#1C1C1C] transition-transform duration-300 group-hover/all:scale-x-100" />
            </span>
            <ArrowRight className="size-4 transition-transform duration-300 group-hover/all:translate-x-1" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6">
          {BESTSELLERS.map((item, index) => {
            return (
              <article
                key={item.rank}
                data-reveal={index % 2 === 0 ? 'left' : 'right'}
                className="group flex flex-col rounded-[28px] border border-[#1C1C1C]/8 bg-white p-3 transition-shadow duration-300 hover:shadow-[0_34px_70px_-36px_rgba(28,28,28,0.35)]"
              >
                <div className="relative overflow-hidden rounded-[20px]" style={{ backgroundColor: item.tint }}>
                  <div className="aspect-[3/2] w-full overflow-hidden">
                    <DeferredImage
                      src={item.src}
                      srcSet={printGallerySrcSet(item.src)}
                      sizes="(min-width: 640px) 560px, calc(100vw - 40px)"
                      alt={item.alt}
                      width={item.fit === 'contain' ? 720 : 960}
                      height={item.fit === 'contain' ? 720 : 640}
                      className={`h-full w-full ${item.fit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]`}
                    />
                  </div>
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1C1C1C] backdrop-blur">
                    {item.rank}
                  </span>
                  <a
                    href="#price"
                    aria-label={`Request a stand like ${item.title}`}
                    className="absolute right-4 top-4 hidden size-10 translate-y-1 items-center justify-center rounded-full bg-[#E7FF25] text-[#1C1C1C] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
                  >
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <h3 className="text-lg font-medium tracking-tight text-[#1C1C1C]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5E5E]">{item.caption}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#1C1C1C]/12 px-2.5 py-1 text-[11px] font-medium text-[#3B3F3C]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href="#price"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005840] underline-offset-4 hover:underline"
                    >
                      Request a stand
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface TrustProfessionsProps {
  isSignedIn: boolean;
  workspacePath: string;
}

export function TrustProfessions({ isSignedIn, workspacePath }: TrustProfessionsProps) {
  const ctaHref = isSignedIn ? workspacePath : '/signup';
  const ctaLabel = isSignedIn ? 'Open workspace' : 'Create an account';
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const touch = window.matchMedia('(hover: none)').matches;
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const item = entry.target as HTMLElement;
          delete item.dataset.wait;
          if (touch) {
            const card = item.querySelector<HTMLElement>('[data-prof-card]');
            const delay = parseFloat(getComputedStyle(item).getPropertyValue('--td')) || 0;
            timers.push(window.setTimeout(() => card?.setAttribute('data-open', ''), 260 + delay));
          }
        }
      },
      { threshold: 0.35 }
    );
    for (const item of items) {
      if (item.getBoundingClientRect().top > window.innerHeight * 0.9) item.dataset.wait = '';
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const handlePress = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    const card = event.currentTarget;
    card.dataset.press = '';
    window.setTimeout(() => {
      delete card.dataset.press;
    }, 220);
  };

  return (
    <section id="professions" className="border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div data-reveal="left">
            <p className="trust-eyebrow">Shop by shop type</p>
            <h2 className="trust-h2 mt-3 max-w-[16ch]">Built for every type of shop.</h2>
          </div>
          <div className="flex max-w-[42ch] flex-col items-start gap-4" data-reveal="right">
            <p className="text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
              Pick your trade. Every box opens one shop page with your reviews, WhatsApp, menu, map and social links.
              Change it anytime without a reprint.
            </p>
            <a
              href="#process"
              className="group/prof inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold leading-none text-[#005840] transition-colors hover:text-[#00412F]"
            >
              See how it works
              <ArrowRight
                className="size-4 transition-transform duration-300 ease-out group-hover/prof:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        <ul
          ref={listRef}
          className="mt-10 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 lg:mt-12 lg:gap-8"
        >
          {PROFESSIONS.map((profession, index) => {
            const folderColor = FOLDER_COLORS[index % FOLDER_COLORS.length];
            return (
            <li
              key={profession.name}
              data-prof-item
              className="tprof-item"
              style={
                {
                  '--td': `${(index % 2) * 90}ms`,
                  '--tprof-panel-bg': folderColor.panel,
                  '--tprof-back-bg': folderColor.back,
                } as CSSProperties
              }
            >
              <Link
                href={ctaHref}
                aria-label={`${profession.name} — ${ctaLabel}`}
                data-prof-card
                onPointerDown={handlePress}
                className="tprof block rounded-[24px] text-[#1C1C1C] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005840]"
              >
                <div className="tprof-plate">
                  <span className="tprof-back" aria-hidden="true" />
                  <span className="tprof-shadow" aria-hidden="true" />
                  {(['l', 'c', 'r'] as const).map((position, shotIndex) => {
                    const shot = PRINT_SHOTS[profession.files[shotIndex]];
                    return (
                      <span
                        key={position}
                        className={`tprof-file tprof-file-${position}`}
                        style={{ backgroundColor: shot.bg }}
                        aria-hidden="true"
                      >
                        <DeferredImage
                          src={shot.src}
                          srcSet={printGallerySrcSet(shot.src)}
                          sizes="(min-width: 1024px) 280px, 40vw"
                          alt=""
                          width={720}
                          height={720}
                          className="block size-full object-cover"
                        />
                      </span>
                    );
                  })}
                  <div className="tprof-panel">
                    <svg
                      className="tprof-outline tprof-outline-wide"
                      viewBox="0 0 720 440"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d={FOLDER_OUTLINE_WIDE} />
                    </svg>
                    <svg
                      className="tprof-outline tprof-outline-tall"
                      viewBox="0 0 840 660"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d={FOLDER_OUTLINE_TALL} />
                    </svg>
                    <div className="tprof-info">
                      <p className="tprof-name">{profession.name}</p>
                      <p className="tprof-sub">{profession.line}</p>
                    </div>
                    <p className="tprof-badge">{String(index + 1).padStart(2, '0')}</p>
                    <span className="tprof-btn" aria-hidden="true">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function TrustGallery() {
  const marqueeRef = useRef<HTMLDivElement>(null);

  // The strip uses large images, so only animate it while it is near the screen.
  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        marquee.dataset.paused = entry.isIntersecting ? 'false' : 'true';
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(marquee);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="print-gallery" className="relative overflow-clip border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap" data-reveal="left">
        <div className="max-w-2xl">
          <p className="trust-eyebrow">Print Gallery</p>
          <h2 className="trust-h2 mt-3">Stands, posters and cards for your counter.</h2>
          <p className="mt-4 text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Tap and scan both open the same shop page, so you can edit links and design at any time without reprinting.
          </p>
        </div>
      </div>

      <div ref={marqueeRef} data-paused="true" className="trust-marquee relative mt-10 overflow-hidden py-2">
        <div className="trust-marquee-track trust-marquee-slow flex w-max items-center">
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex items-center gap-4 pr-4 sm:gap-5 sm:pr-5">
              {GALLERY.map((item) => (
                <figure
                  key={`${item.src}-${dup}`}
                  className="group relative w-[210px] shrink-0 overflow-hidden rounded-[24px] border border-[#1C1C1C]/10 bg-[#EDEFEC] sm:w-[280px]"
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <img
                      src={item.src}
                      srcSet={printGallerySrcSet(item.src)}
                      sizes="(min-width: 640px) 280px, 210px"
                      alt={dup === 0 ? item.alt : ''}
                      width={1024}
                      height={1024}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="absolute inset-x-0 bottom-0 bg-[#1C1C1C]/85 p-4 text-sm font-medium text-[#F9F9F9]">
                    {item.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
