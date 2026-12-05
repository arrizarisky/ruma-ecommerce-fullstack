'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, ShieldAlert, Truck } from 'lucide-react';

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
        className="md:hidden border-t border-gray-100 px-4 py-2 flex items-center gap-1.5 overflow-x-auto bg-[#FAFAFA]"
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
                  ? 'bg-[#1E3A2B] text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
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
      className="hidden md:flex items-center gap-1.5 pl-4 border-l border-gray-200"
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
                ? 'bg-[#1E3A2B]/10 text-[#1E3A2B]'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
