'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Layers, LayoutGrid, Sparkles, Truck } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();

  const isHome = pathname === '/';
  const isCatalog = pathname.startsWith('/catalog');
  const isMoodboard = pathname.startsWith('/moodboard');
  const isOrders =
    pathname.startsWith('/track') || pathname.startsWith('/orders');

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-[35] bg-white/95 backdrop-blur-md border-t border-[#F3F4F6] px-1 py-1 shadow-lg"
    >
      <div className="grid grid-cols-5 items-center justify-around text-center">
        {/* Beranda */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isHome ? 'text-[#1A241E] font-semibold' : 'text-[#6B7280]'
          }`}
        >
          <div className="relative inline-flex items-center justify-center">
            <Home className={`w-5 h-5 ${isHome ? 'text-[#DB9558]' : ''}`} />
          </div>
          <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
            Beranda
          </span>
        </Link>

        {/* Katalog */}
        <Link
          href="/catalog"
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isCatalog ? 'text-[#1A241E] font-semibold' : 'text-[#6B7280]'
          }`}
        >
          <div className="relative inline-flex items-center justify-center">
            <LayoutGrid className={`w-5 h-5 ${isCatalog ? 'text-[#DB9558]' : ''}`} />
          </div>
          <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
            Katalog
          </span>
        </Link>

        {/* Shop by Room */}
        <Link
          href="/?view=rooms"
          className="flex flex-col items-center justify-center py-1 transition-colors text-[#6B7280] hover:text-[#DB9558]"
        >
          <div className="relative inline-flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#DB9558]" />
          </div>
          <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
            Ruangan
          </span>
        </Link>

        {/* Moodboard */}
        <Link
          href="/moodboard"
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isMoodboard ? 'text-[#1A241E] font-semibold' : 'text-[#6B7280]'
          }`}
        >
          <div className="relative inline-flex items-center justify-center">
            <Layers className={`w-5 h-5 ${isMoodboard ? 'text-[#97A87A]' : ''}`} />
          </div>
          <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
            Moodboard
          </span>
        </Link>

        {/* Lacak / Pesanan */}
        <Link
          href="/track"
          className={`flex flex-col items-center justify-center py-1 transition-colors ${
            isOrders ? 'text-[#1A241E] font-semibold' : 'text-[#6B7280]'
          }`}
        >
          <div className="relative inline-flex items-center justify-center">
            <Truck className={`w-5 h-5 ${isOrders ? 'text-[#DB9558]' : ''}`} />
          </div>
          <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
            Pesanan
          </span>
        </Link>
      </div>
    </nav>
  );
}
