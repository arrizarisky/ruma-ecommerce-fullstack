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
            +62 823-1164-9195-RUMA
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
            {/* Instagram */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              title="Instagram Ruma"
              aria-label="Instagram"
              className="w-5 h-5 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>

            {/* Pinterest */}
            <a
              href="https://pinterest.com"
              target="_blank"
              rel="noreferrer"
              title="Pinterest Inspirasi"
              aria-label="Pinterest"
              className="w-5 h-5 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <svg
                className="w-3 h-3 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
              </svg>
            </a>

            {/* WhatsApp */}
            <a
              href="tel:+6281288007862"
              title="WhatsApp Konsultasi"
              aria-label="WhatsApp"
              className="w-5 h-5 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-colors"
            >
              <svg
                className="w-3 h-3 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.344-1.766-.656-3.078-1.328-5.094-4.453-5.25-4.656-.156-.203-1.25-1.672-1.25-3.188s.797-2.266 1.078-2.578c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.109.938 2.266.078.156.125.344.016.547-.109.203-.156.344-.313.531-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.172.313.781 1.297 1.688 2.109 1.156 1.031 2.141 1.359 2.453 1.516.313.156.484.125.672-.078.188-.203.781-.906.984-1.219.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
              </svg>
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
