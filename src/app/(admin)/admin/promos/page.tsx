import type { Metadata } from 'next';
import { PromoManagerView } from '@/components/admin/PromoManagerView';
import { getAdminPromoCodes } from '@/lib/queries/admin-promos';

export const metadata: Metadata = {
  title: 'Admin Kode Promo | Ruma.',
  description:
    'Kelola kode promo dan voucher diskon RUMA termasuk voucher pengguna baru RUMA25, batas minimal belanja, dan kuota pemakaian.',
};

export default async function AdminPromosPage() {
  const promos = await getAdminPromoCodes();

  return (
    <PromoManagerView
      initialPromos={promos}
      initialNowIso={new Date().toISOString()}
    />
  );
}
