'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertInfoIcon,
  ArrowLeftIcon,
  LockPrivacyIcon,
  PackageBoxIcon,
  SearchIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import type { PublicTrackedOrderDTO } from '@/types/tracking';
import { LiveCargoMapSection } from './LiveCargoMapSection';
import { ShipmentPackageTimeline } from './ShipmentPackageTimeline';
import { TrackingProgressStepper } from './TrackingProgressStepper';
import {
  getOrderStatusBadge,
  TrackingBannerHeader,
  TrackingValuePropsStrip,
} from './TrackingSharedChrome';

interface TrackOrderViewProps {
  initialOrderCode?: string;
}

export function TrackOrderView({ initialOrderCode = '' }: TrackOrderViewProps) {
  const [orderCodeInput, setOrderCodeInput] = useState(initialOrderCode);
  const [emailInput, setEmailInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] =
    useState<PublicTrackedOrderDTO | null>(null);
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(
    null
  );

  const handleTrackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedCode = orderCodeInput
      .trim()
      .replace(/^#+/, '')
      .toUpperCase();
    const normalizedEmail = emailInput.trim().toLowerCase();

    if (!normalizedCode || !normalizedEmail) {
      setErrorMessage(
        'Silakan isi Order ID (RUMA-YYYY-XXXXXX) dan Billing Email akun pembeli.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_code: normalizedCode,
          email: normalizedEmail,
        }),
      });

      const body = (await response.json()) as {
        data?: PublicTrackedOrderDTO;
        error?: string;
      };

      if (!response.ok || !body.data) {
        setErrorMessage(
          body.error ?? 'Pesanan tidak ditemukan atau email tidak sesuai.'
        );
        return;
      }

      setTrackedOrder(body.data);
      setSelectedShipmentId(body.data.shipments[0]?.id ?? null);
    } catch {
      setErrorMessage(
        'Koneksi terganggu saat melacak pesanan. Silakan coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setTrackedOrder(null);
    setSelectedShipmentId(null);
    setErrorMessage(null);
  };

  return (
    <div className="w-full bg-white min-h-screen text-[#1A241E]">
      <TrackingBannerHeader
        orderCode={trackedOrder?.order_code ?? null}
        onResetTrack={handleReset}
      />

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {!trackedOrder ? (
          /* ======================================================== */
          /* VIEW 1: SEARCH FORM                                      */
          /* ======================================================== */
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="space-y-2.5 max-w-3xl">
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                To track your order please enter your <strong>Order ID</strong>{' '}
                and <strong>Billing Email</strong> in the box below and press
                the &ldquo;Track Order&rdquo; button. This was given to you on
                your receipt and in your RUMA account order history.
              </p>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] border border-[#D1FAE5] text-xs text-[#047857] font-semibold">
                <LockPrivacyIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                <span>
                  Demi keamanan dan privasi Anda, rincian alamat pengiriman
                  hanya ditampilkan saat Anda masuk ke akun.
                </span>
              </div>
            </div>

            <form
              onSubmit={(e) => void handleTrackSubmit(e)}
              className="space-y-6 max-w-3xl"
            >
              <div className="space-y-2">
                <label
                  htmlFor="track-order-code-input"
                  className="block text-sm sm:text-base font-semibold text-[#1A241E]"
                >
                  Order ID <span className="text-rose-500">*</span>
                </label>
                <input
                  id="track-order-code-input"
                  type="text"
                  value={orderCodeInput}
                  onChange={(e) => {
                    setOrderCodeInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter Your Order ID (contoh: RUMA-2026-VSPK7J)"
                  autoComplete="off"
                  className="w-full px-5 py-3.5 sm:py-4 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base font-mono placeholder:font-sans placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="track-order-email-input"
                  className="block text-sm sm:text-base font-semibold text-[#1A241E]"
                >
                  Billing Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="track-order-email-input"
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter Email Address"
                  autoComplete="email"
                  className="w-full px-5 py-3.5 sm:py-4 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-3"
                >
                  <AlertInfoIcon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <p className="font-semibold">{errorMessage}</p>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  id="track-order-submit-btn"
                  disabled={isLoading}
                  className="py-3.5 px-9 sm:px-11 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-all shadow-xs hover:shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <SearchIcon className="w-4 h-4" />
                  <span>{isLoading ? 'Memeriksa...' : 'Track Order'}</span>
                </button>

                <Link
                  href="/account?tab=orders"
                  className="py-3.5 px-6 rounded-full border border-[#E5E7EB] hover:border-[#D1D5DB] bg-white text-[#4B5563] font-semibold text-xs sm:text-sm transition-colors"
                >
                  Lihat Riwayat Akun Saya
                </Link>
              </div>
            </form>
          </div>
        ) : (
          /* ======================================================== */
          /* VIEW 2: ORDER STATUS PAGE (Matches legacy-ui + Journey)  */
          /* ======================================================== */
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top Title & Order ID Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A241E] tracking-tight">
                    Order Status
                  </h2>
                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold border ${
                      getOrderStatusBadge(trackedOrder.status).className
                    }`}
                  >
                    {getOrderStatusBadge(trackedOrder.status).label}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-semibold text-[#4B5563] font-mono">
                  Order ID : #{trackedOrder.order_code}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {trackedOrder.courier_service} • Dibuat{' '}
                  {formatDate(trackedOrder.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-full border border-[#E5E7EB] hover:border-[#1A241E] bg-white text-[#4B5563] text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Lacak ID Lain</span>
                </button>

                <Link
                  href={`/orders/${encodeURIComponent(trackedOrder.order_code)}`}
                  className="px-4 py-2 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold transition-all shadow-2xs"
                >
                  Download Invoice
                </Link>
              </div>
            </div>

            {/* 1. HORIZONTAL PROGRESS STEPPER */}
            <TrackingProgressStepper
              orderStatus={trackedOrder.status}
              createdAt={trackedOrder.created_at}
              shipments={trackedOrder.shipments}
              selectedShipmentId={selectedShipmentId}
            />

            {/* 2. LIVE INTERACTIVE LEAFLET MAP SECTION (WITH MOBIL BOX MARKER) */}
            <LiveCargoMapSection
              orderCode={trackedOrder.order_code}
              orderStatus={trackedOrder.status}
              courierService={trackedOrder.courier_service}
              shipments={trackedOrder.shipments}
              selectedShipmentId={selectedShipmentId}
            />

            {/* 3. RIWAYAT PERJALANAN & MULTI-PACKAGE TIMELINE */}
            <ShipmentPackageTimeline
              orderStatus={trackedOrder.status}
              shipments={trackedOrder.shipments}
              combinedEvents={trackedOrder.shipment_events}
              items={trackedOrder.items}
              selectedShipmentId={selectedShipmentId}
              onSelectShipmentId={setSelectedShipmentId}
            />

            {/* 4. PRODUCTS CARD (Exact Match to legacy-ui TrackOrderPage) */}
            <div className="bg-white rounded-2xl border border-[#F3F4F6] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-6">
                <h3 className="text-base sm:text-lg font-bold text-[#1A241E]">
                  Products
                </h3>
                <span className="text-xs font-semibold text-[#6B7280]">
                  {trackedOrder.items.length} item
                </span>
              </div>

              <div className="divide-y divide-[#F3F4F6]">
                {trackedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex items-center gap-4 sm:gap-5"
                  >
                    <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-[#F3F4F6] border border-[#F3F4F6] flex items-center justify-center shrink-0 overflow-hidden relative">
                      {item.image_url ? (
                        <ImageWithSkeleton
                          src={item.image_url}
                          alt={item.product_name_snapshot}
                          objectFit="cover"
                          sizes="72px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#9CA3AF]">
                          <PackageBoxIcon className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-[#1A241E] leading-snug truncate">
                        {item.product_name_snapshot}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#6B7280] font-medium">
                        Color : {item.variant_label_snapshot} &nbsp;|&nbsp;{' '}
                        {item.quantity} Qty.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <TrackingValuePropsStrip />
      </div>
    </div>
  );
}
