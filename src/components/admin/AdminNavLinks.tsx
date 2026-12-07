'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, ShieldAlert, Sofa, Truck } from 'lucide-react';

const ADMIN_NAV_ITEMS = [
  {
    href: '/admin/shipments',
    label: 'Pengiriman & Simulator',
    shortLabel: 'Pengiriman',
    icon: Truck,
  },
  {
    href: '/admin/products',
    label: 'Produk & Varian',
    shortLabel: 'Produk',
    icon: Box,
  },
  {
    href: '/admin/rooms',
    label: 'Shop by Room',
    shortLabel: 'Shop by Room',
    icon: Sofa,
  },
  {
    href: '/admin/claims',
    label: 'Klaim Garansi',
    shortLabel: 'Klaim',
    icon: ShieldAlert,
  },
] as const;

export function AdminNavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav
        aria-label="Navigasi Admin Mobile"
        className="md:hidden border-t border-[#F3F4F6] px-4 py-2 flex items-center gap-1.5 overflow-x-auto bg-[#FCFBF8]"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-white border border-[#E5E7EB] text-[#4B5563] hover:bg-[#FAFAF7]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigasi Admin"
      className="hidden md:flex items-center gap-1.5 pl-4 border-l border-[#E5E7EB]"
    >
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              isActive
                ? 'bg-[#FCF9EA] border border-[#FDE68A] text-[#1A241E]'
                : 'text-[#4B5563] hover:text-[#1A241E] hover:bg-[#F3F4F6]'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 ${isActive ? 'text-[#DB9558]' : ''}`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
