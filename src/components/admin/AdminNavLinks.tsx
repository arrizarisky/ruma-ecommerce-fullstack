'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpenIcon,
  PackageBoxIcon,
  ShieldAlertIcon,
  SofaIcon,
  TagDiscountIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';

const ADMIN_NAV_ITEMS = [
  {
    href: '/admin/shipments',
    label: 'Pengiriman & Simulator',
    shortLabel: 'Pengiriman',
    icon: TruckDeliveryIcon,
  },
  {
    href: '/admin/products',
    label: 'Produk & Varian',
    shortLabel: 'Produk',
    icon: PackageBoxIcon,
  },
  {
    href: '/admin/promos',
    label: 'Kode Promo',
    shortLabel: 'Promo',
    icon: TagDiscountIcon,
  },
  {
    href: '/admin/rooms',
    label: 'Shop by Room',
    shortLabel: 'Shop by Room',
    icon: SofaIcon,
  },
  {
    href: '/admin/blog',
    label: 'Blog & Jurnal',
    shortLabel: 'Blog',
    icon: BookOpenIcon,
  },
  {
    href: '/admin/claims',
    label: 'Klaim Garansi',
    shortLabel: 'Klaim',
    icon: ShieldAlertIcon,
  },
] as const;

export function AdminNavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi Admin"
      className="flex flex-nowrap items-center gap-2 py-2.5 overflow-x-auto no-scrollbar"
    >
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors border ${
              isActive
                ? 'bg-[#1A241E] border-[#1A241E] text-white shadow-2xs'
                : 'bg-white border-[#E5E7EB] text-[#4B5563] hover:text-[#1A241E] hover:bg-[#FAFAF7]'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 shrink-0 ${
                isActive ? 'text-[#DB9558]' : 'text-[#6B7280]'
              }`}
            />
            <span className="sm:hidden">{item.shortLabel}</span>
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
