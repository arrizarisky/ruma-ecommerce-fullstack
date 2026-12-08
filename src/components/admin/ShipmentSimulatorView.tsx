'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckIcon,
  ExternalLinkIcon,
  PackageBoxIcon,
  SearchIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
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
        className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      };
    case 'processing':
      return {
        label: 'Dikemas (Processing)',
        className: 'bg-[#FCF9EA] text-[#DB9558] border-[#FDE68A]',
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
        className: 'bg-[#ECFDF5] text-[#047857] border-[#D1FAE5]',
      };
    default:
      return {
        label: status,
        className: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]',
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
            Manajemen Paket &amp; Simulator Kurir
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
            Pecah pesanan lunas menjadi beberapa koli pengiriman (multi-package)
            dan simulasikan pergerakan resi 1-klik hingga status tiba (delivered).
          </p>
        </div>

        <Link
          href="/track"
          target="_blank"
          className="px-4 py-2 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-xs font-bold text-[#1A241E] inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>Buka Halaman /track Publik</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-in fade-in duration-200"
        >
          <CheckIcon className="w-4 h-4 text-[#047857] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Siap Dikemas (Paid)</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {countPaid}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            Dikirim Sebagian
          </p>
          <p className="text-2xl font-extrabold text-[#DB9558] mt-1">
            {countPartial}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            Dikemas / Perjalanan
          </p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {countInTransit}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            Selesai (Delivered)
          </p>
          <p className="text-2xl font-extrabold text-[#047857] mt-1">
            {countDelivered}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#FCFBF8] text-[#4B5563] hover:bg-[#F3F4F6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari RUMA-2026-..., resi, atau kota..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-2">
          <PackageBoxIcon className="w-10 h-10 text-[#D1D5DB] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Tidak ada pesanan yang cocok dengan filter ini
          </p>
          <p className="text-xs text-[#6B7280]">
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
                className="rounded-3xl bg-white border border-[#F3F4F6] shadow-xs overflow-hidden"
              >
                {/* Order Header Strip */}
                <div className="p-5 sm:px-7 bg-[#FCFBF8] border-b border-[#F3F4F6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base sm:text-lg font-extrabold text-[#1A241E]">
                        #{order.order_code}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-bold border ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-[#6B7280]">
                        {order.shipments.length} koli • {order.order_items.length}{' '}
                        item
                      </span>
                    </div>

                    <p className="text-xs text-[#4B5563]">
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
                      className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-semibold text-[#1A241E] inline-flex items-center gap-1.5"
                    >
                      <TruckDeliveryIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                      <span>Preview Pelanggan</span>
                    </Link>

                    <Link
                      href={`/track?code=${encodeURIComponent(order.order_code)}`}
                      target="_blank"
                      className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-semibold text-[#1A241E] inline-flex items-center gap-1.5"
                    >
                      <span>Lacak Publik</span>
                      <ExternalLinkIcon className="w-3 h-3" />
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
