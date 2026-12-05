import type { Metadata } from 'next';
import { ShipmentSimulatorView } from '@/components/admin/ShipmentSimulatorView';
import { getAdminFulfillmentOrders } from '@/lib/queries/admin-shipments';

export const metadata: Metadata = {
  title: 'Admin Simulator Pengiriman | Ruma.',
  description:
    'Kelola pemecahan paket multi-koli dan simulasikan pergerakan status kurir kargo RUMA.',
};

export default async function AdminShipmentsPage() {
  const orders = await getAdminFulfillmentOrders();

  return <ShipmentSimulatorView initialOrders={orders} />;
}
