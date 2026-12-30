'use client';

import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { apiFetch } from '../../lib/api.ts';

type Status = 'idle' | 'sending' | 'sent';

export function TrustInquiry() {
  const [name, setName] = useState('');
  const [shop, setShop] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus('sending');
    setError(null);
    try {
      await apiFetch('/api/public/inquiries', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), shop: shop.trim(), phone: phone.trim() }),
      });
      setStatus('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your request. Please try again.');
      setStatus('idle');
    }
  };

  const inputClass =
    'h-12 w-full rounded-2xl border border-[#E4E6E3] bg-white px-4 text-sm text-[#1C1C1C] placeholder:text-[#1C1C1C]/35 focus:border-[#005840] focus:outline-none focus:ring-2 focus:ring-[#005840]/20';

  return (
    <section id="price" className="border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div data-reveal="left">
          <p className="trust-eyebrow">Get a stand</p>
          <h2 className="trust-h2 mt-3">Tell us about your shop.</h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Fill in your name, business name and phone number. Your details come straight to our team. We call you on
            working days to plan your stand and visit your shop.
          </p>
        </div>

        <div data-reveal="right" className="rounded-[32px] border border-[#E4E6E3] bg-[#F3F5F2] p-6 sm:p-8">
          {status === 'sent' ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
              <span className="grid size-12 place-items-center rounded-full bg-[#E7FF25] text-[#1C1C1C]">
                <Check className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-[#1C1C1C]">Thank you.</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5E5E5E]">
                We received your request. Our team will call you on {phone.trim()} on working days to talk about your
                stand.
              </p>
              <button
                type="button"
                onClick={() => {
                  setName('');
                  setShop('');
                  setPhone('');
                  setStatus('idle');
                }}
                className="mt-5 text-sm font-semibold text-[#005840] underline underline-offset-4"
              >
                Send another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div>
                <label htmlFor="inquiry-name" className="mb-1.5 block text-sm font-medium text-[#1C1C1C]">
                  Your name
                </label>
                <input
                  id="inquiry-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Riya Sharma"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="inquiry-shop" className="mb-1.5 block text-sm font-medium text-[#1C1C1C]">
                  Business name
                </label>
                <input
                  id="inquiry-shop"
                  name="shop"
                  type="text"
                  required
                  autoComplete="organization"
                  maxLength={120}
                  value={shop}
                  onChange={(e) => setShop(e.target.value)}
                  placeholder="e.g., Chai Point Cafe"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="inquiry-phone" className="mb-1.5 block text-sm font-medium text-[#1C1C1C]">
                  Phone number
                </label>
                <input
                  id="inquiry-phone"
                  name="phone"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., +91 98765 43210"
                  className={inputClass}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#A3123A]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1C1C1C] px-6 text-sm font-semibold text-[#E7FF25] transition-colors hover:bg-[#005840] disabled:opacity-60 sm:w-auto sm:self-start"
              >
                {status === 'sending' ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : null}
                Send my request
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <p className="text-xs leading-relaxed text-[#5E5E5E]">
                We use your number only to answer this request.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
