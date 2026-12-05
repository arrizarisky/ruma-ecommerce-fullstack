import type { Metadata } from 'next';
import { TrackOrderView } from '@/components/tracking/TrackOrderView';
import { cleanSearchParams } from '@/lib/validators/catalog';
import { trackSearchParamsSchema } from '@/lib/validators/tracking';

export const metadata: Metadata = {
  title: 'Lacak Pesanan | Ruma.',
  description:
    'Lacak status pesanan dan riwayat perjalanan paket kargo furnitur RUMA menggunakan Kode Pesanan dan Email akun Anda.',
};

export default async function TrackOrderPage(props: PageProps<'/track'>) {
  const rawSearch = await props.searchParams;
  const parsed = trackSearchParamsSchema.safeParse(
    cleanSearchParams(rawSearch)
  );
  const initialOrderCode = parsed.success ? (parsed.data.code ?? '') : '';

  return <TrackOrderView initialOrderCode={initialOrderCode} />;
}
