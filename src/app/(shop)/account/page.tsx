import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import {
  AccountShell,
  type AccountTabKey,
} from '@/components/account/AccountShell';
import {
  getUserAddresses,
  getUserOrdersSummary,
  getUserProfile,
  getUserWarrantyClaims,
} from '@/lib/queries/account';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Akun Saya | Ruma.',
  description:
    'Kelola profil, buku alamat terenkripsi, riwayat pesanan multi-paket, dan klaim garansi furnitur RUMA Anda.',
};

function normalizeTabParam(tab?: string): AccountTabKey {
  if (
    tab === 'profile' ||
    tab === 'orders' ||
    tab === 'addresses' ||
    tab === 'claims'
  ) {
    return tab;
  }
  return 'profile';
}

function normalizeOrderCodeParam(order?: string): string | null {
  if (!order) return null;
  const trimmed = order.trim().toUpperCase();
  return /^RUMA-\d{4}-[A-Z0-9]{6}$/.test(trimmed) ? trimmed : null;
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; order?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/account');
  }

  const sp = await searchParams;
  const highlightOrderCode = normalizeOrderCodeParam(sp.order);
  const initialTab = sp.tab
    ? normalizeTabParam(sp.tab)
    : highlightOrderCode
      ? 'orders'
      : 'profile';

  const [profile, addresses, orders, claims] = await Promise.all([
    getUserProfile(user.id, user.email ?? ''),
    getUserAddresses(user.id),
    getUserOrdersSummary(user.id),
    getUserWarrantyClaims(user.id),
  ]);

  const safeProfile = profile ?? {
    id: user.id,
    email: user.email ?? '',
    fullName: user.email ? user.email.split('@')[0] : 'Anggota RUMA',
    role: 'customer' as const,
    phone: null,
    avatarUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <AccountShell
      key={`${initialTab}-${highlightOrderCode ?? 'none'}`}
      initialTab={initialTab}
      highlightOrderCode={highlightOrderCode}
      initialProfile={safeProfile}
      initialAddresses={addresses}
      initialOrders={orders}
      initialClaims={claims}
    />
  );
}
