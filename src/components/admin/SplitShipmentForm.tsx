'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertInfoIcon,
  PackageBoxIcon,
  PlusIcon,
  SparkleBadgeIcon,
  SpinnerIcon,
} from '@/components/ui/RumaIcons';
import { generateSuggestedTrackingNumber } from '@/lib/constants/shipment-simulator';
import type {
  AdminOrderFulfillmentDTO,
  AdminOrderItemSummaryDTO,
} from '@/types/tracking';

interface SplitShipmentFormProps {
  order: AdminOrderFulfillmentDTO;
  unassignedItems: AdminOrderItemSummaryDTO[];
  onCreated: (message: string) => void;
}

function defaultEtaIsoDate(daysAhead = 4): string {
  const dt = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt);
}

function extractCourierName(courierService: string): string {
  const part = courierService.split('·')[0]?.trim();
  return part && part.length >= 2 ? part : 'JNE Trucking (JTR)';
}

function buildSuggestedPackageLabel(
  order: AdminOrderFulfillmentDTO,
  selectedItems: AdminOrderItemSummaryDTO[],
  unassignedCount: number
): string {
  const nextPkgNo = order.shipments.length + 1;
  const isSplitting =
    selectedItems.length > 0 && selectedItems.length < unassignedCount;
  const estTotal = isSplitting
    ? nextPkgNo + 1
    : Math.max(nextPkgNo, order.shipments.length + 1);
  const firstTitle =
    selectedItems[0]?.product_name_snapshot.slice(0, 42) ?? 'Furnitur RUMA';

  return `Paket ${nextPkgNo}/${estTotal} — ${firstTitle}`;
}

export function SplitShipmentForm({
  order,
  unassignedItems,
  onCreated,
}: SplitShipmentFormProps) {
  const initialCourier = extractCourierName(order.courier_service);
  const initialSelectedIds =
    unassignedItems.length > 1
      ? [unassignedItems[0].id]
      : unassignedItems.map((it) => it.id);

  const [selectedItemIds, setSelectedItemIds] =
    useState<string[]>(initialSelectedIds);
  const [courierName, setCourierName] = useState(initialCourier);
  const [packageLabel, setPackageLabel] = useState(() =>
    buildSuggestedPackageLabel(
      order,
      unassignedItems.filter((it) => initialSelectedIds.includes(it.id)),
      unassignedItems.length
    )
  );
  const [trackingNumber, setTrackingNumber] = useState(() =>
    generateSuggestedTrackingNumber(
      order.order_code,
      initialCourier,
      order.shipments.length + 1
    )
  );
  const [estimatedDelivery, setEstimatedDelivery] = useState(() =>
    defaultEtaIsoDate(4)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleItem = (itemId: string) => {
    setSelectedItemIds((prev) => {
      const next = prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId];

      const selectedObjs = unassignedItems.filter((it) => next.includes(it.id));
      if (selectedObjs.length > 0) {
        setPackageLabel(
          buildSuggestedPackageLabel(order, selectedObjs, unassignedItems.length)
        );
      }
      return next;
    });
  };

  const selectAllRemaining = () => {
    const allIds = unassignedItems.map((it) => it.id);
    setSelectedItemIds(allIds);
    setPackageLabel(
      buildSuggestedPackageLabel(order, unassignedItems, unassignedItems.length)
    );
  };

  const selectFirstSingleItem = () => {
    if (unassignedItems.length === 0) return;
    const first = unassignedItems[0];
    setSelectedItemIds([first.id]);
    setPackageLabel(
      buildSuggestedPackageLabel(order, [first], unassignedItems.length)
    );
  };

  const handleRegenerateTracking = () => {
    setTrackingNumber(
      generateSuggestedTrackingNumber(
        order.order_code,
        courierName,
        order.shipments.length + 1
      )
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (selectedItemIds.length === 0) {
      setErrorMessage(
        'Pilih minimal 1 item untuk dimasukkan ke paket pengiriman ini.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: {
        order_id: string;
        package_label: string;
        courier_name: string;
        tracking_number: string;
        order_item_ids: string[];
        estimated_delivery?: string | null;
      } = {
        order_id: order.id,
        package_label: packageLabel.trim(),
        courier_name: courierName.trim(),
        tracking_number: trackingNumber.trim().toUpperCase(),
        order_item_ids: selectedItemIds,
      };

      if (estimatedDelivery.trim()) {
        payload.estimated_delivery = estimatedDelivery.trim();
      }

      const response = await fetch('/api/admin/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as {
        error?: string;
        data?: { order_status?: string };
      };

      if (!response.ok) {
        setErrorMessage(body.error ?? 'Gagal membuat paket pengiriman.');
        return;
      }

      onCreated(
        `Paket "${payload.package_label}" (${payload.tracking_number}) berhasil dibuat.`
      );
    } catch {
      setErrorMessage('Gagal menghubungi server admin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="p-4 sm:p-5 rounded-2xl bg-[#FCFBF8] border border-[#FDE68A] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1A241E]">
          <PackageBoxIcon className="w-4 h-4 text-[#DB9558]" />
          <span>
            Buat / Pecah Paket Pengiriman ({unassignedItems.length} item belum
            terpaket)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {unassignedItems.length > 1 && (
            <button
              type="button"
              onClick={selectFirstSingleItem}
              className="px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] hover:border-[#1A241E] text-[11px] font-semibold text-[#4B5563] cursor-pointer"
            >
              Split 1 Item Saja
            </button>
          )}
          <button
            type="button"
            onClick={selectAllRemaining}
            className="px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] hover:border-[#1A241E] text-[11px] font-semibold text-[#4B5563] cursor-pointer"
          >
            Pilih Semua Sisa ({unassignedItems.length})
          </button>
        </div>
      </div>

      {/* Item Checkboxes */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold text-[#4B5563]">
          Pilih Item yang Masuk ke Koli Ini:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {unassignedItems.map((item) => {
            const checked = selectedItemIds.includes(item.id);
            return (
              <label
                key={item.id}
                className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                  checked
                    ? 'bg-white border-[#1A241E] ring-1 ring-[#1A241E]/30'
                    : 'bg-white/80 border-[#E5E7EB] hover:bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem(item.id)}
                  className="mt-0.5 accent-[#1A241E] rounded cursor-pointer"
                />
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-[#1A241E] truncate">
                    {item.product_name_snapshot}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    {item.variant_label_snapshot} • Qty: {item.quantity}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Package Metadata Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="space-y-1">
          <label className="block font-semibold text-[#4B5563]">
            Label Paket
          </label>
          <input
            type="text"
            required
            value={packageLabel}
            onChange={(e) => setPackageLabel(e.target.value)}
            placeholder="Paket 1/2 — Meja Lipat"
            className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
          />
        </div>

        <div className="space-y-1">
          <label className="block font-semibold text-[#4B5563]">
            Nama Kurir Kargo
          </label>
          <input
            type="text"
            required
            value={courierName}
            onChange={(e) => setCourierName(e.target.value)}
            placeholder="JNE Trucking (JTR)"
            className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="block font-semibold text-[#4B5563]">
              Nomor Resi
            </label>
            <button
              type="button"
              onClick={handleRegenerateTracking}
              className="text-[10px] font-bold text-[#DB9558] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              <SparkleBadgeIcon className="w-3 h-3" />
              <span>Generate</span>
            </button>
          </div>
          <input
            type="text"
            required
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
            placeholder="JTR-2026-XXXXXX-K1"
            className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white font-mono font-semibold text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
          />
        </div>

        <div className="space-y-1">
          <label className="block font-semibold text-[#4B5563]">
            Estimasi Tiba (Opsional)
          </label>
          <input
            type="date"
            value={estimatedDelivery}
            onChange={(e) => setEstimatedDelivery(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
          />
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
          <AlertInfoIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="font-semibold">{errorMessage}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || selectedItemIds.length === 0}
          className="px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
        >
          {isSubmitting ? (
            <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <PlusIcon className="w-3.5 h-3.5" />
          )}
          <span>
            {isSubmitting
              ? 'Membuat Paket...'
              : 'Buat Paket & Terbitkan Resi (Dikemas)'}
          </span>
        </button>
      </div>
    </form>
  );
}
