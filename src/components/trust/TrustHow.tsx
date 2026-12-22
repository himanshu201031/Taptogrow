'use client';

import { ArrowRight, Plus } from 'lucide-react';
import { useState } from 'react';

const STEPS = [
  {
    n: '01',
    kicker: 'Print the box',
    title: 'Pick a design and print it',
    body: 'Choose a poster or an NFC card. Our team prints it with one permanent QR code and one NFC tap point.',
    chips: ['A4 poster', 'Counter card', 'NFC + QR'],
  },
  {
    n: '02',
    kicker: 'Place it on the counter',
    title: 'Put it where customers pay',
    body: 'Stand the poster by the till or drop the card in the bill tray. No wires, no power, nothing to charge.',
    chips: ['Counter', 'Table', 'Bill tray'],
  },
  {
    n: '03',
    kicker: 'Tap or scan',
    title: 'One tap or scan opens the page',
    body: 'A phone taps the NFC badge, or any camera scans the QR code. The shop page opens in the browser. No app to install.',
    chips: ['NFC tap', 'QR scan', 'No app'],
  },
  {
    n: '04',
    kicker: 'Your shop page opens',
    title: 'Every link in one clean place',
    body: 'Google reviews, WhatsApp, menu, map and social links sit on one page with your logo and colours.',
    chips: ['Google reviews', 'WhatsApp', 'Menu', 'Map', 'Socials'],
  },
  {
    n: '05',
    kicker: 'One more tap',
    title: 'The customer takes the next step',
    body: 'One tap opens your Google review form. Another sends a WhatsApp message or asks for directions.',
    chips: ['Google review', 'WhatsApp chat', 'Directions'],
  },
  {
    n: '06',
    kicker: 'Edit anytime',
    title: 'Change links, keep the same code',
    body: 'Update an offer, change the menu or restyle the page from your workspace. The printed QR and NFC stay the same.',
    chips: ['Live edits', 'No reprint', 'New design'],
  },
];

export function TrustHow() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="how" className="border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start" data-reveal>
          <p className="trust-eyebrow">How it works</p>
          <h2 className="trust-h2 mt-3">
            One box. One process.
            <br />
            From counter to reviews.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Every box we print is made to bring results, not just look good. Tap through the six steps to see what happens
            after the print.
          </p>
          <a
            href="#bestsellers"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full border border-[#1C1C1C]/15 bg-white px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]/40"
          >
            See the designs
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div className="lg:col-span-7" data-reveal>
          <div className="border-b border-[#E4E6E3]">
            {STEPS.map((step, index) => {
              const open = index === openIndex;
              return (
                <div key={step.n} className="border-t border-[#E4E6E3]">
                  <h3>
                    <button
                      type="button"
                      id={`how-button-${step.n}`}
                      aria-expanded={open}
                      aria-controls={`how-panel-${step.n}`}
                      onClick={() => setOpenIndex(open ? -1 : index)}
                      className="grid w-full cursor-pointer grid-cols-[44px_1fr_44px] items-center gap-3 py-6 text-left sm:gap-4"
                    >
                      <span
                        className={`inline-grid h-7 w-11 place-items-center rounded-full font-mono text-xs font-semibold transition-colors duration-300 ${
                          open ? 'bg-[#E7FF25] text-[#1C1C1C]' : 'text-[#005840]'
                        }`}
                      >
                        {step.n}
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E5E5E]">{step.kicker}</span>
                        <span className="text-xl font-medium tracking-tight text-[#1C1C1C] sm:text-2xl">{step.title}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid size-9 place-items-center justify-self-end rounded-full border transition-all duration-300 ${
                          open
                            ? 'rotate-45 border-[#1C1C1C] bg-[#1C1C1C] text-[#E7FF25]'
                            : 'border-[#1C1C1C]/15 text-[#1C1C1C]'
                        }`}
                      >
                        <Plus className="size-4" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`how-panel-${step.n}`}
                    role="region"
                    aria-labelledby={`how-button-${step.n}`}
                    aria-hidden={!open}
                    className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-7 sm:pl-[60px]">
                        <p className="max-w-xl text-base leading-relaxed text-[#5E5E5E]">{step.body}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {step.chips.map((chip) => (
                            <span
                              key={chip}
                              className="rounded-full border border-[#1C1C1C]/12 bg-white px-3 py-1.5 text-xs font-medium text-[#3B3F3C]"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
