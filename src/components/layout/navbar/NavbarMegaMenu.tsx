'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { MEGA_MENU_COLUMNS } from './nav-data';

interface NavbarMegaMenuProps {
  isOpen: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}

export function NavbarMegaMenu({
  isOpen,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: NavbarMegaMenuProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="navbar-categories-mega-menu"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="absolute left-4 right-4 sm:left-8 sm:right-8 lg:left-12 lg:right-12 top-full z-50 pt-2"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <div className="w-full bg-white rounded-3xl shadow-2xl border border-[#F3F4F6] p-8 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 items-stretch">
              {MEGA_MENU_COLUMNS.map((col) => (
                <div key={col.title}>
                  <h4 className="font-bold text-[#1A241E] text-base sm:text-lg mb-4">
                    {col.title}
                  </h4>
                  <ul className="space-y-3">
                    {col.items.map((item) => (
                      <li key={item}>
                        <Link
                          href={`/catalog?q=${encodeURIComponent(item)}`}
                          onClick={onClose}
                          className="text-[#4B5563] hover:text-[#1A241E] hover:translate-x-1.5 transition-all text-sm font-medium block py-0.5"
                        >
                          {item}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* Promotional Offer Card */}
              <div className="bg-[#FCF9EA] ring-1 ring-[#FDE68A] rounded-3xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden relative shadow-sm min-h-[340px]">
                <div className="text-center z-10">
                  <div className="text-xs font-semibold text-[#DB9558] tracking-wide">
                    — Latest Offers
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#1A241E] mt-1 leading-tight">
                    15% Off on Furniture
                  </h3>
                  <Link
                    href="/catalog"
                    id="mega-menu-shop-now-btn"
                    onClick={onClose}
                    className="mt-3.5 inline-block bg-[#1A241E] hover:bg-[#1A241E]/90 text-white px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-sm transition-transform active:scale-95"
                  >
                    Shop Now
                  </Link>
                </div>

                <div className="mt-4 relative h-52 -mb-7 -mx-6 overflow-hidden">
                  <Image
                    src="/images/banner-wood-chair.webp"
                    alt="15% Off on Furniture Promo"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-center contrast-105"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
