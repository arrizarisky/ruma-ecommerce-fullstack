import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { OrderTrackingDetailView } from '@/components/tracking/OrderTrackingDetailView';
import { getAuthenticatedOrderDetailByCode } from '@/lib/queries/orders';
import { createClient } from '@/lib/supabase/server';
import { orderCodeParamsSchema } from '@/lib/validators/tracking';

const loadOrderForViewer = cache(async (orderCode: string) => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authenticated: false as const, orderDetail: null };
  }

  const orderDetail = await getAuthenticatedOrderDetailByCode(
    supabase,
    orderCode
  );
  return { authenticated: true as const, orderDetail };
});

export async function generateMetadata(
  props: PageProps<'/orders/[orderCode]'>
): Promise<Metadata> {
  const rawParams = await props.params;
  const parsed = orderCodeParamsSchema.safeParse(rawParams);
  if (!parsed.success) {
    notFound();
  }

  const viewer = await loadOrderForViewer(parsed.data.orderCode);
  if (viewer.authenticated && !viewer.orderDetail) {
    notFound();
  }

  return {
    title: `Lacak Pesanan #${parsed.data.orderCode} | Ruma.`,
    description:
      'Pantau status pengiriman multi-paket, kronologi resi kargo, dan panduan perakitan digital pesanan RUMA Anda.',
  };
}

export default async function OrderTrackingPage(
  props: PageProps<'/orders/[orderCode]'>
) {
  const rawParams = await props.params;
  const paramParsed = orderCodeParamsSchema.safeParse(rawParams);
  if (!paramParsed.success) {
    notFound();
  }

  const normalizedOrderCode = paramParsed.data.orderCode;
  const viewer = await loadOrderForViewer(normalizedOrderCode);

  if (!viewer.authenticated) {
    redirect(
      `/login?next=${encodeURIComponent(`/orders/${normalizedOrderCode}`)}`
    );
  }

  if (!viewer.orderDetail) {
    notFound();
  }

  return <OrderTrackingDetailView initialOrder={viewer.orderDetail} />;
}
