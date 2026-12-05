'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  Package,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import type { OrderStatus } from '@/types/database';
import type { PublicTrackedOrderDTO } from '@/types/tracking';
import { ShipmentPackageTimeline } from './ShipmentPackageTimeline';
import { TrackingProgressStepper } from './TrackingProgressStepper';

interface TrackOrderViewProps {
  initialOrderCode?: string;
}

function getOrderStatusBadge(status: OrderStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'Menunggu Pembayaran',
        className: 'border-[#F5A623] text-[#B45309] bg-[#FFFBF0]',
      };
    case 'paid':
    case 'processing':
      return {
        label: 'Sedang Dikemas',
        className: 'border-[#F5A623] text-[#D97706] bg-[#FFFBF0]',
      };
    case 'partially_shipped':
      return {
        label: 'Dikirim Sebagian',
        className: 'border-[#3B82F6] text-[#2563EB] bg-[#EFF6FF]',
      };
    case 'shipped':
      return {
        label: 'Dalam Pengiriman',
        className: 'border-[#3B82F6] text-[#2563EB] bg-[#EFF6FF]',
      };
    case 'delivered':
    case 'completed':
      return {
        label: 'Tiba di Tujuan',
        className: 'border-[#10B981] text-[#059669] bg-[#ECFDF5]',
      };
    case 'cancelled':
    case 'refunded':
      return {
        label: status === 'refunded' ? 'Dana Dikembalikan' : 'Dibatalkan',
        className: 'border-[#EF4444] text-[#DC2626] bg-[#FEF2F2]',
      };
  }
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
        'Silakan isi Kode Pesanan (RUMA-YYYY-XXXXXX) dan Email Akun pembeli.'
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
        'Tidak dapat menghubungi server pelacakan. Silakan coba lagi.'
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
    <div className="w-full bg-white min-h-screen text-[#222222]">
      {/* 1. Header Banner with Polka Dot Motif matching legacy TrackOrderPage */}
      <div className="relative w-full bg-[#F7F8FA] border-b border-[#EAEAEA] overflow-hidden py-12 sm:py-16">
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <svg
            className="absolute -top-4 right-8 sm:right-24 w-40 h-40 text-gray-300/80"
            viewBox="0 0 160 160"
            fill="currentColor"
          >
            <circle cx="20" cy="20" r="3.5" />
            <circle cx="50" cy="18" r="3.5" />
            <circle cx="80" cy="22" r="3.5" />
            <circle cx="110" cy="15" r="3.5" />
            <circle cx="35" cy="45" r="3.5" />
            <circle cx="65" cy="42" r="3.5" />
            <circle cx="95" cy="48" r="3.5" />
            <circle cx="125" cy="38" r="3.5" />
            <circle cx="50" cy="70" r="3.5" />
            <circle cx="80" cy="68" r="3.5" />
            <circle cx="110" cy="72" r="3.5" />
            <circle cx="140" cy="62" r="3.5" />
            <circle cx="70" cy="95" r="3.5" />
            <circle cx="100" cy="92" r="3.5" />
            <circle cx="130" cy="98" r="3.5" />
          </svg>

          <svg
            className="absolute top-10 sm:top-14 left-6 sm:left-24 w-36 h-36 text-gray-300/70"
            viewBox="0 0 140 140"
            fill="currentColor"
          >
            <circle cx="15" cy="40" r="3.5" />
            <circle cx="45" cy="35" r="3.5" />
            <circle cx="75" cy="42" r="3.5" />
            <circle cx="30" cy="65" r="3.5" />
            <circle cx="60" cy="60" r="3.5" />
            <circle cx="90" cy="68" r="3.5" />
            <circle cx="120" cy="62" r="3.5" />
            <circle cx="45" cy="90" r="3.5" />
            <circle cx="75" cy="85" r="3.5" />
            <circle cx="105" cy="92" r="3.5" />
          </svg>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-2.5">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
            Lacak Pesanan
          </h1>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-xs sm:text-sm text-gray-500 font-medium pt-0.5"
          >
            <Link href="/" className="hover:text-gray-900 transition-colors">
              Beranda
            </Link>
            <span className="text-gray-400">/</span>
            <button
              type="button"
              onClick={handleReset}
              className={`hover:text-gray-900 transition-colors cursor-pointer ${
                !trackedOrder ? 'text-gray-700 font-semibold' : 'text-gray-500'
              }`}
            >
              Lacak Pesanan
            </button>
            {trackedOrder && (
              <>
                <span className="text-gray-400">/</span>
                <span className="text-gray-800 font-semibold font-mono">
                  #{trackedOrder.order_code}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {!trackedOrder ? (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="space-y-2 max-w-3xl">
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Masukkan <strong>Kode Pesanan</strong> dan{' '}
                <strong>Email Akun</strong> yang digunakan saat checkout untuk
                melihat status pengiriman dan timeline resi kargo Anda secara
                langsung.
              </p>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#7A907C]/10 border border-[#7A907C]/25 text-xs text-[#1E3A2B] font-semibold">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Privasi Terjaga: Lacak publik tidak menampilkan alamat rumah,
                  nomor HP, maupun nama penerima.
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
                  className="block text-sm sm:text-base font-semibold text-gray-900"
                >
                  Kode Pesanan <span className="text-rose-500">*</span>
                </label>
                <input
                  id="track-order-code-input"
                  type="text"
                  value={orderCodeInput}
                  onChange={(e) => {
                    setOrderCodeInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Contoh: RUMA-2026-VSPK7J"
                  autoComplete="off"
                  className="w-full px-5 py-3.5 sm:py-4 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base font-mono placeholder:font-sans placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="track-order-email-input"
                  className="block text-sm sm:text-base font-semibold text-gray-900"
                >
                  Email Akun Pembeli <span className="text-rose-500">*</span>
                </label>
                <input
                  id="track-order-email-input"
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Masukkan email akun yang terdaftar"
                  autoComplete="email"
                  className="w-full px-5 py-3.5 sm:py-4 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <p className="font-semibold">{errorMessage}</p>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  id="track-order-submit-btn"
                  disabled={isLoading}
                  className="py-3.5 px-9 sm:px-11 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-all shadow-xs hover:shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>{isLoading ? 'Memeriksa...' : 'Lacak Pesanan'}</span>
                </button>

                <Link
                  href="/account?tab=orders"
                  className="py-3.5 px-6 rounded-full border border-gray-200 hover:border-gray-300 bg-white text-gray-700 font-semibold text-xs sm:text-sm transition-colors"
                >
                  Lihat Riwayat Akun Saya
                </Link>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Status Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
                    Status Pengiriman
                  </h2>
                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold border ${
                      getOrderStatusBadge(trackedOrder.status).className
                    }`}
                  >
                    {getOrderStatusBadge(trackedOrder.status).label}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">
                  Kode:{' '}
                  <span className="font-mono font-bold text-gray-900">
                    #{trackedOrder.order_code}
                  </span>{' '}
                  • Kurir: {trackedOrder.courier_service} • Dibuat{' '}
                  {formatDate(trackedOrder.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-full border border-gray-300 hover:border-gray-400 bg-white text-gray-700 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Lacak Kode Lain</span>
                </button>

                <Link
                  href={`/orders/${encodeURIComponent(trackedOrder.order_code)}`}
                  className="px-4 py-2 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold transition-all shadow-2xs inline-flex items-center gap-1.5"
                >
                  <span>Detail Penuh &amp; Invoice</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 1. Horizontal Progress Stepper */}
            <TrackingProgressStepper
              orderStatus={trackedOrder.status}
              createdAt={trackedOrder.created_at}
              shipments={trackedOrder.shipments}
              selectedShipmentId={selectedShipmentId}
            />

            {/* 2. Multi-Package Selector & Vertical Timeline */}
            <ShipmentPackageTimeline
              orderStatus={trackedOrder.status}
              shipments={trackedOrder.shipments}
              combinedEvents={trackedOrder.shipment_events}
              items={trackedOrder.items}
              selectedShipmentId={selectedShipmentId}
              onSelectShipmentId={setSelectedShipmentId}
            />

            {/* 3. Non-PII Items Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-5">
                Produk dalam Pesanan ({trackedOrder.items.length})
              </h3>

              <div className="divide-y divide-gray-100">
                {trackedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex items-center gap-4 sm:gap-5"
                  >
                    <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 shrink-0 overflow-hidden relative">
                      {item.image_url ? (
                        <ImageWithSkeleton
                          src={item.image_url}
                          alt={item.product_name_snapshot}
                          objectFit="cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Package className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-gray-900 leading-snug truncate">
                        {item.product_name_snapshot}
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-500 font-medium">
                        Varian: {item.variant_label_snapshot} • Qty:{' '}
                        {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Value Props Strip */}
        <div className="pt-8 sm:pt-12 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-6 lg:gap-10">
            <div className="flex items-center gap-4">
              <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#F7F8FA] border border-gray-200 flex items-center justify-center text-[#1E3A2B]">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900 tracking-tight">
                  Kargo Terproteksi
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Proteksi peti kayu &amp; pelacakan koli real-time.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#F7F8FA] border border-gray-200 flex items-center justify-center text-[#1E3A2B]">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900 tracking-tight">
                  Privasi Zero-PII
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Alamat dan kontak pembeli hanya terbuka untuk pemilik akun.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#F7F8FA] border border-gray-200 flex items-center justify-center text-[#1E3A2B]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900 tracking-tight">
                  Garansi 2 Tahun
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Dukungan panduan rakit &amp; purna jual transparan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
