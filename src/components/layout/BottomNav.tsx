'use client';

import { Suspense, type ComponentType } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  CatalogDuotoneIcon,
  HomeDuotoneIcon,
  MoodboardDuotoneIcon,
  OrdersTruckDuotoneIcon,
  RoomArmchairDuotoneIcon,
  type BottomNavIconProps,
} from './BottomNavIcons';

type NavTabKey = 'home' | 'catalog' | 'rooms' | 'moodboard' | 'orders';

interface BottomNavItemConfig {
  key: NavTabKey;
  label: string;
  href: string;
  Icon: ComponentType<BottomNavIconProps>;
}

const BOTTOM_NAV_ITEMS: readonly BottomNavItemConfig[] = [
  {
    key: 'home',
    label: 'Beranda',
    href: '/',
    Icon: HomeDuotoneIcon,
  },
  {
    key: 'catalog',
    label: 'Katalog',
    href: '/catalog',
    Icon: CatalogDuotoneIcon,
  },
  {
    key: 'rooms',
    label: 'Ruangan',
    href: '/?view=rooms',
    Icon: RoomArmchairDuotoneIcon,
  },
  {
    key: 'moodboard',
    label: 'Moodboard',
    href: '/moodboard',
    Icon: MoodboardDuotoneIcon,
  },
  {
    key: 'orders',
    label: 'Pesanan',
    href: '/track',
    Icon: OrdersTruckDuotoneIcon,
  },
];

function resolveActiveTab(pathname: string, isRoomsView: boolean): NavTabKey | null {
  if (pathname === '/') {
    return isRoomsView ? 'rooms' : 'home';
  }
  if (pathname.startsWith('/catalog')) return 'catalog';
  if (pathname.startsWith('/moodboard')) return 'moodboard';
  if (pathname.startsWith('/track') || pathname.startsWith('/orders')) {
    return 'orders';
  }
  return null;
}

function BottomNavContent({
  pathname,
  isRoomsView,
}: {
  pathname: string;
  isRoomsView: boolean;
}) {
  const activeTab = resolveActiveTab(pathname, isRoomsView);

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-[35] bg-white/95 backdrop-blur-md border-t border-[#F3F4F6] px-1 pt-1 pb-safe shadow-lg"
    >
      <div className="grid grid-cols-5 items-center justify-around text-center">
        {BOTTOM_NAV_ITEMS.map(({ key, label, href, Icon }) => {
          const isActive = activeTab === key;

          return (
            <Link
              key={key}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center justify-center py-0.5 transition-colors duration-200"
            >
              <div
                className={`relative inline-flex items-center justify-center px-3.5 py-1 rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'bg-[#FCF9EA] border-[#FDE68A]/70'
                    : 'border-transparent'
                }`}
              >
                <Icon
                  className={`w-6 h-6 transition-colors duration-200 ${
                    isActive ? 'text-[#DB9558]' : 'text-[#6B7280]'
                  }`}
                />
              </div>
              <span
                className={`text-[11px] leading-tight mt-0.5 whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? 'font-bold text-[#1A241E]'
                    : 'font-medium text-[#6B7280]'
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function BottomNavWithParams() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isRoomsView = pathname === '/' && searchParams.get('view') === 'rooms';

  return <BottomNavContent pathname={pathname} isRoomsView={isRoomsView} />;
}

function BottomNavFallback() {
  const pathname = usePathname();

  return <BottomNavContent pathname={pathname} isRoomsView={false} />;
}

export function BottomNav() {
  return (
    <Suspense fallback={<BottomNavFallback />}>
      <BottomNavWithParams />
    </Suspense>
  );
}
