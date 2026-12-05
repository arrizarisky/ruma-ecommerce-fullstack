import type { Metadata } from 'next';
import { ClaimReviewerView } from '@/components/admin/ClaimReviewerView';
import { getAdminWarrantyClaims } from '@/lib/queries/admin-claims';

export const metadata: Metadata = {
  title: 'Admin Klaim Garansi | Ruma.',
  description:
    'Tinjau video bukti unboxing privat dan kelola keputusan klaim garansi pelanggan RUMA.',
};

export default async function AdminClaimsPage() {
  const claims = await getAdminWarrantyClaims();

  return <ClaimReviewerView initialClaims={claims} />;
}
