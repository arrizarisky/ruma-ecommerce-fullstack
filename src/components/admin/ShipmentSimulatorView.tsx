'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ExternalLink,
  Package,
  Search,
  Truck,
} from 'lucide-react';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type { OrderStatus } from '@/types/database';
import type { AdminOrderFulfillmentDTO } from '@/types/tracking';
import { AdminShipmentCard } from './AdminShipmentCard';
import { SplitShipmentForm } from './SplitShipmentForm';

interface ShipmentSimulatorViewProps {
  initialOrders: AdminOrderFulfillmentDTO[];
}

type AdminOrderFilter = 'all' | 'action_needed' | 'in_transit' | 'delivered';

function getAdminOrderBadge(status: OrderStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'paid':
      return {
        label: 'Lunas — Siap Dikemas',
        className: 'bg-[#FFFBF0] text-[#B45309] border-[#F5A623]',
      };
    case 'processing':
      return {
        label: 'Dikemas (Processing)',
        className: 'bg-[#FFFBF0] text-[#D97706] border-[#F5A623]',
      };
    case 'partially_shipped':
      return {
        label: 'Sebagian Dikirim',
        className: 'bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6]',
      };
    case 'shipped':
      return {
        label: 'Dalam Pengiriman',
        className: 'bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6]',
      };
    case 'delivered':
    case 'completed':
      return {
        label: 'Tiba di Tujuan (Delivered)',
        className: 'bg-[#ECFDF5] text-[#059669] border-[#10B981]',
      };
    default:
      return {
        label: status,
        className: 'bg-gray-100 text-gray-700 border-gray-300',
      };
  }
}

export function ShipmentSimulatorView({
  initialOrders,
}: ShipmentSimulatorViewProps) {
  const router = useRouter();
  const orders = initialOrders;
  const [statusFilter, setStatusFilter] = useState<AdminOrderFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToastAndRefresh = (message: string) => {
    setToastMessage(message);
    router.refresh();
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4000);
  };

  const countPaid = orders.filter((o) => o.status === 'paid').length;
  const countPartial = orders.filter(
    (o) => o.status === 'partially_shipped'
  ).length;
  const countInTransit = orders.filter(
    (o) => o.status === 'processing' || o.status === 'shipped'
  ).length;
  const countDelivered = orders.filter(
    (o) => o.status === 'delivered' || o.status === 'completed'
  ).length;

  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const match =
        order.order_code.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.shipping_city_name.toLowerCase().includes(q) ||
        order.shipments.some((s) =>
          s.tracking_number.toLowerCase().includes(q)
        );
      if (!match) return false;
    }

    if (statusFilter === 'action_needed') {
      return (
        order.status === 'paid' ||
        order.status === 'partially_shipped' ||
        order.order_items.some((item) => item.shipment_id === null)
      );
    }
    if (statusFilter === 'in_transit') {
      return (
        order.status === 'processing' ||
        order.status === 'partially_shipped' ||
        order.status === 'shipped'
      );
    }
    if (statusFilter === 'delivered') {
      return order.status === 'delivered' || order.status === 'completed';
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Manajemen Paket &amp; Simulator Kurir
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Pecah pesanan lunas menjadi beberapa koli pengiriman (multi-package)
            dan simulasikan pergerakan resi 1-klik hingga status tiba (delivered).
          </p>
        </div>

        <Link
          href="/track"
          target="_blank"
          className="px-4 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-xs font-bold text-gray-800 inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>Buka Halaman /track Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-in fade-in duration-200"
        >
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <p className="text-xs text-gray-500 font-medium">Siap Dikemas (Paid)</p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {countPaid}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <p className="text-xs text-gray-500 font-medium">
            Dikirim Sebagian
          </p>
          <p className="text-2xl font-extrabold text-[#2563EB] mt-1">
            {countPartial}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <p className="text-xs text-gray-500 font-medium">
            Dikemas / Perjalanan
          </p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {countInTransit}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <p className="text-xs text-gray-500 font-medium">
            Selesai (Delivered)
          </p>
          <p className="text-2xl font-extrabold text-[#1E3A2B] mt-1">
            {countDelivered}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `Semua (${orders.length})` },
            { key: 'action_needed', label: 'Perlu Packing / Split' },
            { key: 'in_transit', label: 'Aktif Dikirim' },
            { key: 'delivered', label: 'Delivered' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as AdminOrderFilter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#1E3A2B] text-white'
                  : 'bg-[#F7F8FA] text-gray-700 hover:bg-gray-200/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari RUMA-2026-..., resi, atau kota..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-gray-200 bg-[#F7F8FA] text-xs text-gray-900 focus:outline-none focus:bg-white focus:border-[#1E3A2B]"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-gray-300 bg-white space-y-2">
          <Package className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-sm font-bold text-gray-900">
            Tidak ada pesanan yang cocok dengan filter ini
          </p>
          <p className="text-xs text-gray-500">
            Pesanan yang telah terverifikasi pembayaran Midtrans-nya akan muncul
            otomatis di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const badge = getAdminOrderBadge(order.status);
            const unassignedItems = order.order_items.filter(
              (item) => item.shipment_id === null
            );
            const canCreateShipment =
              unassignedItems.length > 0 &&
              (order.status === 'paid' ||
                order.status === 'processing' ||
                order.status === 'partially_shipped' ||
                order.status === 'shipped');

            return (
              <section
                key={order.id}
                id={`admin-order-${order.order_code}`}
                className="rounded-3xl bg-white border border-gray-200 shadow-xs overflow-hidden"
              >
                {/* Order Header Strip */}
                <div className="p-5 sm:px-7 bg-[#FAFAFA] border-b border-gray-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base sm:text-lg font-extrabold text-gray-900">
                        #{order.order_code}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-bold border ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-gray-500">
                        {order.shipments.length} koli • {order.order_items.length}{' '}
                        item
                      </span>
                    </div>

                    <p className="text-xs text-gray-600">
                      Pembeli: <strong>{order.customer_name}</strong> • Tujuan:{' '}
                      <strong>{order.shipping_city_name}</strong> • Kurir:{' '}
                      {order.courier_service} • Total:{' '}
                      <strong>{formatRupiah(order.grand_total)}</strong> •{' '}
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/orders/${encodeURIComponent(order.order_code)}`}
                      target="_blank"
                      className="px-3.5 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-800 inline-flex items-center gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5 text-[#1E3A2B]" />
                      <span>Preview Pelanggan</span>
                    </Link>

                    <Link
                      href={`/track?code=${encodeURIComponent(order.order_code)}`}
                      target="_blank"
                      className="px-3.5 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-800 inline-flex items-center gap-1.5"
                    >
                      <span>Lacak Publik</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Body: Existing Shipments + Split Shipment Form */}
                <div className="p-5 sm:p-7 space-y-5">
                  {order.shipments.length > 0 && (
                    <div className="space-y-4">
                      {order.shipments.map((shipment) => (
                        <AdminShipmentCard
                          key={shipment.id}
                          shipment={shipment}
                          shippingCityName={order.shipping_city_name}
                          assignedItems={order.order_items.filter(
                            (it) => it.shipment_id === shipment.id
                          )}
                          onAdvanced={showToastAndRefresh}
                        />
                      ))}
                    </div>
                  )}

                  {canCreateShipment && (
                    <SplitShipmentForm
                      key={`${order.id}-${order.shipments.length}-${unassignedItems.length}`}
                      order={order}
                      unassignedItems={unassignedItems}
                      onCreated={showToastAndRefresh}
                    />
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
