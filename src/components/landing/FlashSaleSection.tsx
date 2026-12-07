'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FlashSaleSection() {
  const [timer, setTimer] = useState({
    days: 4,
    hours: 14,
    minutes: 48,
    seconds: 18,
  });

  useEffect(() => {
    const id = setInterval(() => {
      setTimer((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0)
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0)
          return {
            ...prev,
            days: prev.days - 1,
            hours: 23,
            minutes: 59,
            seconds: 59,
          };
        return { days: 4, hours: 14, minutes: 48, seconds: 18 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="w-full bg-[#FCF9EA] border-y border-[#FDE68A]/50">
      <div className="py-10 sm:py-16 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-stretch gap-6 sm:gap-8">
          {/* Left: Flash Sale Timer Card */}
          <div className="flex-1 lg:w-[58%] bg-white border border-[#FDE68A]/60 rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden flex flex-col items-center justify-center text-center shadow-xs">
            <div
              className="absolute top-6 right-7 sm:top-8 sm:right-10 pointer-events-none grid grid-cols-4 gap-2 opacity-35"
              aria-hidden="true"
            >
              {Array.from({ length: 16 }).map((_, i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#DB9558]" />
              ))}
            </div>

            <div
              className="absolute bottom-6 left-7 sm:bottom-8 sm:left-10 pointer-events-none grid grid-cols-4 gap-2 opacity-35"
              aria-hidden="true"
            >
              {Array.from({ length: 16 }).map((_, i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#DB9558]" />
              ))}
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
              Flash <span className="text-[#DB9558]">Sale!</span>
            </h2>

            <p className="text-sm sm:text-base text-[#4B5563] font-medium mt-3 sm:mt-4">
              Get 25% off - Limited Time Offer!
            </p>

            <div className="flex items-center justify-center gap-3 sm:gap-6 mt-8 sm:mt-10 select-none">
              <div className="flex flex-col items-center min-w-[52px] sm:min-w-[64px]">
                <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
                  {String(timer.days).padStart(2, '0')}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#6B7280] mt-1.5">
                  Days
                </span>
              </div>

              <span className="text-2xl sm:text-3xl font-black text-[#92400E] pb-5 sm:pb-6">
                :
              </span>

              <div className="flex flex-col items-center min-w-[52px] sm:min-w-[64px]">
                <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
                  {String(timer.hours).padStart(2, '0')}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#6B7280] mt-1.5">
                  Hours
                </span>
              </div>

              <span className="text-2xl sm:text-3xl font-black text-[#92400E] pb-5 sm:pb-6">
                :
              </span>

              <div className="flex flex-col items-center min-w-[52px] sm:min-w-[64px]">
                <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
                  {String(timer.minutes).padStart(2, '0')}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#6B7280] mt-1.5">
                  Minutes
                </span>
              </div>

              <span className="text-2xl sm:text-3xl font-black text-[#92400E] pb-5 sm:pb-6">
                :
              </span>

              <div className="flex flex-col items-center min-w-[52px] sm:min-w-[64px]">
                <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
                  {String(timer.seconds).padStart(2, '0')}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#6B7280] mt-1.5">
                  Seconds
                </span>
              </div>
            </div>

            <Link
              href="/catalog?sort=discount"
              className="mt-8 sm:mt-10 inline-flex items-center justify-center gap-2.5 px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-sm sm:text-base transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105 group"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Right: Two Vertical Portrait Cards */}
          <div className="lg:w-[42%] grid grid-cols-2 gap-4 sm:gap-6">
            <Link
              href="/catalog?category=kursi"
              className="relative rounded-3xl overflow-hidden group aspect-[9/16] min-h-[360px] sm:min-h-[420px] bg-[#FFFBEB] shadow-xs hover:shadow-md transition-all block"
            >
              <Image
                src="https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80"
                alt="Dining Room Furniture Set"
                fill
                sizes="(max-width: 1024px) 50vw, 22vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-3 sm:inset-4 rounded-2xl border border-[#FDE68A] pointer-events-none z-10 transition-transform duration-500 group-hover:scale-[0.98]" />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-black/15 transition-colors pointer-events-none" />
            </Link>

            <Link
              href="/catalog?category=sofa-duduk"
              className="relative rounded-3xl overflow-hidden group aspect-[9/16] min-h-[360px] sm:min-h-[420px] bg-[#FFFBEB] shadow-xs hover:shadow-md transition-all block"
            >
              <Image
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80"
                alt="Living Room Window Lounge Sofa"
                fill
                sizes="(max-width: 1024px) 50vw, 22vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-3 sm:inset-4 rounded-2xl border border-[#FDE68A] pointer-events-none z-10 transition-transform duration-500 group-hover:scale-[0.98]" />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-black/15 transition-colors pointer-events-none" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
