'use client';

import Link from 'next/link';
import { MapPinIcon, TruckDeliveryIcon } from '@/components/ui/RumaIcons';
import { POPULAR_CITIES } from './nav-data';

interface NavbarTopStripProps {
  selectedCity: string;
  onSelectCity: (city: string) => void;
  isAuthenticated: boolean;
}

export function NavbarTopStrip({
  selectedCity,
  onSelectCity,
  isAuthenticated,
}: NavbarTopStripProps) {
  return (
    <div className="hidden md:block bg-[#1A241E] text-white text-xs py-2 px-3 sm:px-6 border-b border-[#1F2937]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Call Us */}
        <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#D1D5DB] shrink-0">
          <span className="font-semibold text-white">Call Us :</span>
          <a
            href="tel:+6281288007862"
            className="hover:text-white transition-colors"
          >
            +62 812-8800-RUMA
          </a>
        </div>

        {/* Center: Promo Offer */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-white text-center truncate">
          <span>
            Sign up and{' '}
            <strong className="text-white font-extrabold">GET 25% OFF</strong>{' '}
            for your first order.
          </span>
          <Link
            href={isAuthenticated ? '/catalog' : '/register'}
            id="topbar-signup-now-btn"
            className="text-[#DB9558] font-bold underline underline-offset-2 hover:text-[#e5a872] ml-1"
          >
            {isAuthenticated ? 'Shop now' : 'Sign up now'}
          </Link>
        </div>

        {/* Right: Social Channels + City Delivery + Track Cargo */}
        <div className="flex items-center gap-3 sm:gap-4 text-[11px] text-[#D1D5DB] shrink-0">
          <div className="hidden lg:flex items-center gap-2 border-r border-[#4B5563] pr-3 text-[#D1D5DB]">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              title="Instagram Ruma"
              className="w-5 h-5 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] flex items-center justify-center transition-colors"
            >
              <span className="text-[10px] font-black">IG</span>
            </a>
            <a
              href="https://pinterest.com"
              target="_blank"
              rel="noreferrer"
              title="Pinterest Inspirasi"
              className="w-5 h-5 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] flex items-center justify-center transition-colors"
            >
              <span className="text-[10px] font-black">P</span>
            </a>
            <a
              href="tel:+6281288007862"
              title="WhatsApp Konsultasi"
              className="w-5 h-5 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] flex items-center justify-center transition-colors"
            >
              <span className="text-[10px] font-black">WA</span>
            </a>
          </div>

          <div className="flex items-center gap-1.5">
            <MapPinIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span className="hidden sm:inline text-[10px] text-[#D1D5DB]">
              Kirim ke:
            </span>
            <select
              aria-label="Kota Pengiriman Kargo"
              value={selectedCity}
              onChange={(e) => onSelectCity(e.target.value)}
              className="bg-transparent text-white font-medium border-b border-[#DB9558]/50 focus:outline-none cursor-pointer py-0.5 text-xs"
            >
              {POPULAR_CITIES.map((c) => (
                <option
                  key={c.name}
                  value={c.name}
                  className="text-[#1A241E] bg-white"
                >
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/track"
            className="hidden sm:flex hover:text-white transition-colors items-center gap-1 underline underline-offset-2 whitespace-nowrap"
          >
            <TruckDeliveryIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span className="text-xs">Lacak Kargo</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
