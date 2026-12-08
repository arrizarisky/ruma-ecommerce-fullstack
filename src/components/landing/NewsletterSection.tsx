'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CheckIcon, MailIcon } from '@/components/ui/RumaIcons';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setError('Silakan masukkan alamat email yang valid.');
      return;
    }
    setError('');
    setSubscribed(true);
  };

  return (
    <section
      id="newsletter-section"
      className="relative overflow-hidden py-7 sm:py-12 md:py-28 px-3 sm:px-6 md:px-8 lg:px-12 bg-white"
    >
      {/* Decorative Scatter Dots - Top Right */}
      <div
        className="absolute top-4 sm:top-8 right-4 sm:right-12 pointer-events-none opacity-60 select-none hidden sm:block"
        aria-hidden="true"
      >
        <svg width="130" height="95" viewBox="0 0 130 95" fill="none">
          <circle cx="20" cy="18" r="3" fill="#DB9558" />
          <circle cx="48" cy="12" r="2.5" fill="#DB9558" />
          <circle cx="75" cy="22" r="3.5" fill="#DB9558" />
          <circle cx="102" cy="14" r="2.5" fill="#DB9558" />
          <circle cx="118" cy="28" r="3" fill="#DB9558" />
          <circle cx="34" cy="42" r="3.5" fill="#DB9558" />
          <circle cx="62" cy="36" r="2.5" fill="#DB9558" />
          <circle cx="88" cy="46" r="3.5" fill="#DB9558" />
          <circle cx="114" cy="52" r="2" fill="#DB9558" />
          <circle cx="18" cy="62" r="2.5" fill="#DB9558" />
          <circle cx="52" cy="68" r="3.5" fill="#DB9558" />
          <circle cx="82" cy="72" r="2.5" fill="#DB9558" />
          <circle cx="106" cy="62" r="3" fill="#DB9558" />
          <circle cx="40" cy="85" r="2" fill="#DB9558" />
          <circle cx="72" cy="88" r="3" fill="#DB9558" />
        </svg>
      </div>

      {/* Decorative Scatter Dots - Bottom Left */}
      <div
        className="absolute bottom-4 sm:bottom-8 left-4 sm:left-12 pointer-events-none opacity-60 select-none hidden sm:block"
        aria-hidden="true"
      >
        <svg width="130" height="95" viewBox="0 0 130 95" fill="none">
          <circle cx="16" cy="24" r="2.5" fill="#97A87A" />
          <circle cx="42" cy="16" r="3.5" fill="#97A87A" />
          <circle cx="68" cy="30" r="2" fill="#97A87A" />
          <circle cx="94" cy="22" r="3" fill="#97A87A" />
          <circle cx="116" cy="32" r="2.5" fill="#97A87A" />
          <circle cx="28" cy="48" r="3.5" fill="#97A87A" />
          <circle cx="56" cy="44" r="2.5" fill="#97A87A" />
          <circle cx="82" cy="54" r="3.5" fill="#97A87A" />
          <circle cx="108" cy="48" r="2" fill="#97A87A" />
          <circle cx="36" cy="74" r="3.5" fill="#97A87A" />
          <circle cx="70" cy="70" r="2.5" fill="#97A87A" />
          <circle cx="98" cy="78" r="3" fill="#97A87A" />
          <circle cx="22" cy="86" r="2" fill="#97A87A" />
          <circle cx="54" cy="90" r="2.5" fill="#97A87A" />
        </svg>
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center justify-center gap-2 mb-1.5 md:mb-3.5">
          <span className="w-4 md:w-6 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
          <span className="text-xs md:text-sm font-bold text-[#DB9558] tracking-wide">
            Our Newsletter
          </span>
        </div>

        <h2 className="text-lg sm:text-2xl md:text-4xl lg:text-[44px] font-black tracking-tight leading-tight text-[#1A241E] max-w-3xl mx-auto">
          Subscribe to Our Newsletter to Get{' '}
          <span className="text-[#1A241E] block sm:inline">
            Updates to Our Latest Collection
          </span>
        </h2>

        <p className="text-xs sm:text-sm md:text-base text-[#6B7280] mt-2 md:mt-4 max-w-xl mx-auto leading-relaxed">
          Get 20% off on your first order just by subscribing to our newsletter
        </p>

        {!subscribed ? (
          <form
            onSubmit={handleSubmit}
            className="mt-5 sm:mt-8 md:mt-10 max-w-2xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 md:gap-4 w-full">
              <div className="relative flex items-center bg-[#F9FAFB] rounded-full border border-[#E5E7EB] hover:border-[#D1D5DB] focus-within:border-[#1A241E] focus-within:ring-1 focus-within:ring-[#1A241E] shadow-xs p-1 pl-1.5 md:p-1.5 md:pl-2 w-full sm:w-[420px] transition-all">
                <div className="w-8 h-8 md:w-11 md:h-11 rounded-full bg-[#1A241E] flex items-center justify-center text-white shrink-0 shadow-xs">
                  <MailIcon className="w-4 h-4 md:w-5 md:h-5 text-white" />
                </div>
                <input
                  type="email"
                  id="newsletter-email-input"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter Email Address"
                  required
                  className="w-full bg-transparent px-2.5 md:px-4 py-1.5 md:py-2 text-xs md:text-sm text-[#1A241E] placeholder-[#9CA3AF] outline-none"
                />
              </div>

              <button
                type="submit"
                id="newsletter-subscribe-btn"
                className="w-full sm:w-auto px-6 py-2.5 md:px-9 md:py-4 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 active:scale-[0.98] text-white font-bold text-xs md:text-base transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer shrink-0 select-none"
              >
                Subscribe
              </button>
            </div>

            {error && (
              <p className="text-xs text-rose-600 mt-2 font-medium">{error}</p>
            )}
          </form>
        ) : (
          <div className="mt-8 sm:mt-10 p-6 sm:p-7 rounded-3xl bg-[#FCFBF8] border border-[#F3F4F6] shadow-sm max-w-lg mx-auto animate-in fade-in duration-300">
            <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#97A87A] flex items-center justify-center mx-auto mb-3">
              <CheckIcon className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-black text-[#1A241E]">
              Terima Kasih Telah Berlangganan!
            </h3>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1 mb-4">
              Kode kupon diskon 20% Anda untuk koleksi furnitur kompak Ruma:
            </p>

            <div className="flex items-center justify-center gap-2 p-3 bg-white rounded-2xl border border-dashed border-[#DB9558]/50 mb-4">
              <span className="font-mono font-black text-lg text-[#1A241E] tracking-wider">
                RUMA20
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('RUMA20');
                  setCopiedCoupon(true);
                  setTimeout(() => setCopiedCoupon(false), 2500);
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#1A241E] text-white text-xs font-bold hover:bg-[#1A241E]/90 transition-colors cursor-pointer"
              >
                {copiedCoupon ? 'Tersalin!' : 'Salin Kupon'}
              </button>
            </div>

            <div className="flex items-center justify-center gap-3">
              <Link
                href="/catalog"
                className="px-5 py-2.5 rounded-full bg-[#DB9558] hover:bg-[#DB9558]/90 text-white text-xs font-bold transition-all shadow-xs"
              >
                Gunakan di Katalog
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubscribed(false);
                  setEmail('');
                }}
                className="px-4 py-2.5 rounded-full text-xs text-[#6B7280] hover:text-[#1A241E] transition-colors cursor-pointer font-medium"
              >
                Daftarkan Email Lain
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
