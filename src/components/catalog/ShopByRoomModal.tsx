'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDimensions, formatRupiah } from '@/lib/formatters';
import type { RoomHotspotItem, RoomWithHotspots } from '@/types/catalog';

interface ShopByRoomModalProps {
  rooms: RoomWithHotspots[];
  isOpen: boolean;
  initialRoomSlug?: string;
  onClose: () => void;
}

export function ShopByRoomModal({
  rooms,
  isOpen,
  initialRoomSlug,
  onClose,
}: ShopByRoomModalProps) {
  const { addItem, addItemsBatch, mutatingVariantIds } = useCart();
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialRoomSlug || rooms[0]?.slug || 'studio'
  );
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');

  const activeScene = useMemo(() => {
    return rooms.find((r) => r.slug === selectedSlug) ?? rooms[0] ?? null;
  }, [rooms, selectedSlug]);

  if (!isOpen || !activeScene) return null;

  const sceneHotspots = activeScene.hotspots.filter(
    (h): h is RoomHotspotItem & { product: NonNullable<RoomHotspotItem['product']> } =>
      Boolean(h.product)
  );

  const totalBundleIdr = sceneHotspots.reduce(
    (sum, item) => sum + (item.variant?.price ?? item.product.basePrice),
    0
  );
  const bundleDiscountIdr = Math.round(totalBundleIdr * 0.1);
  const finalBundleIdr = totalBundleIdr - bundleDiscountIdr;

  const formatPrice = (priceIdr: number) => {
    if (currency === 'USD') {
      return `$${Math.round(priceIdr / 15000).toFixed(2)}`;
    }
    return formatRupiah(priceIdr);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Shop by Room Interaktif"
    >
      <div className="min-h-screen bg-white text-[#18181B]">
        {/* Top Header Bar */}
        <div className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-gray-500 overflow-x-auto py-0.5">
              <span className="font-bold text-gray-900">Ruma Interior</span>
              <span className="text-gray-300">/</span>
              <span className="text-gray-600">Shop by Room</span>
              <span className="text-gray-300">/</span>
              <span className="font-semibold text-[#1E3A2B] truncate">
                {activeScene.roomType}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Currency Switcher */}
              <div className="inline-flex items-center bg-[#F6F7F9] p-0.5 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setCurrency('IDR')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    currency === 'IDR'
                      ? 'bg-white text-gray-900 shadow-xs font-bold'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  IDR (Rp)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-white text-gray-900 shadow-xs font-bold'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  USD ($)
                </button>
              </div>

              <button
                type="button"
                id="close-shop-by-room-btn"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10 sm:space-y-14">
          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-[1.15]">
              Shop by Room — Solusi Interior Hunian Terbatas
            </h1>
            <p className="text-sm sm:text-base text-gray-500 leading-relaxed max-w-2xl">
              Eksplorasi tata letak furnitur multifungsi pada ruangan nyata
              berukuran kompak. Klik pin bernomor pada foto ruangan untuk
              memeriksa dimensi dan melihat detail produk.
            </p>
          </div>

          {/* Room Tabs */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pb-2 border-b border-gray-100">
            {rooms.map((scene) => {
              const isSelected = scene.slug === activeScene.slug;
              return (
                <button
                  key={scene.id}
                  type="button"
                  id={`scene-tab-${scene.slug}`}
                  onClick={() => {
                    setSelectedSlug(scene.slug);
                    setActiveHotspotId(null);
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E3A2B] text-white shadow-xs'
                      : 'bg-[#F6F7F9] text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                  }`}
                >
                  <span>{scene.roomType}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage & Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Interactive Room Canvas */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-[#F6F7F9] p-3 sm:p-5 rounded-3xl border border-gray-100 shadow-xs">
                <div className="relative rounded-2xl overflow-hidden aspect-16/10 bg-gray-200 select-none">
                  <ImageWithSkeleton
                    src={activeScene.coverImageUrl}
                    alt={activeScene.name}
                    objectFit="cover"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    preload
                  />

                  {/* Hotspot Pins */}
                  {sceneHotspots.map((hotspot, idx) => {
                    const isActive = activeHotspotId === hotspot.id;
                    const isHovered = hoveredHotspotId === hotspot.id;
                    const priceIdr =
                      hotspot.variant?.price ?? hotspot.product.basePrice;
                    const thumbUrl =
                      hotspot.variant?.imageUrl ??
                      hotspot.product.defaultVariant.imageUrl;

                    return (
                      <div
                        key={hotspot.id}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                        style={{
                          left: `${hotspot.xPercent}%`,
                          top: `${hotspot.yPercent}%`,
                        }}
                      >
                        <button
                          type="button"
                          id={`hotspot-pin-${hotspot.id}`}
                          onClick={() =>
                            setActiveHotspotId(isActive ? null : hotspot.id)
                          }
                          onMouseEnter={() => setHoveredHotspotId(hotspot.id)}
                          onMouseLeave={() => setHoveredHotspotId(null)}
                          className="relative group focus:outline-hidden cursor-pointer"
                          title={hotspot.note ?? hotspot.product.name}
                          aria-label={`Lihat ${hotspot.note ?? hotspot.product.name}`}
                        >
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1E3A2B] opacity-50" />
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg border-2 border-white transition-all duration-200 ${
                              isActive || isHovered
                                ? 'bg-[#18181B] scale-115 ring-3 ring-[#1E3A2B]/30'
                                : 'bg-[#1E3A2B] hover:scale-110'
                            }`}
                          >
                            <span className="text-[11px] font-extrabold">
                              {idx + 1}
                            </span>
                          </div>
                        </button>

                        {isActive && (
                          <div
                            id={`hotspot-tooltip-${hotspot.id}`}
                            className="absolute left-1/2 bottom-full mb-3.5 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-xl p-4 border border-gray-200/80 text-xs animate-in fade-in zoom-in-95 duration-150 z-30 select-text"
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveHotspotId(null);
                              }}
                              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 cursor-pointer"
                              aria-label="Tutup tooltip"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>

                            <div className="flex gap-3 items-start">
                              <div className="w-16 h-16 rounded-xl bg-[#F6F7F9] border border-gray-100 shrink-0 overflow-hidden relative">
                                <ImageWithSkeleton
                                  src={thumbUrl}
                                  alt={hotspot.product.name}
                                  objectFit="cover"
                                  sizes="64px"
                                />
                              </div>
                              <div className="min-w-0 flex-1 pr-4">
                                <span className="inline-block text-[10px] font-bold text-[#1E3A2B] bg-[#1E3A2B]/10 px-2 py-0.5 rounded-full mb-1">
                                  {hotspot.product.categoryName}
                                </span>
                                <h4 className="font-bold text-gray-900 text-xs leading-snug line-clamp-2">
                                  {hotspot.product.name}
                                </h4>
                                <div className="font-extrabold text-sm text-gray-950 mt-1">
                                  {formatPrice(priceIdr)}
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 text-[11px] text-gray-600 bg-[#F6F7F9] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 font-medium">
                              <Ruler className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span>
                                Dimensi:{' '}
                                {formatDimensions({
                                  length:
                                    hotspot.variant?.lengthCm ??
                                    hotspot.product.dimensions.length,
                                  width:
                                    hotspot.variant?.widthCm ??
                                    hotspot.product.dimensions.width,
                                  height:
                                    hotspot.variant?.heightCm ??
                                    hotspot.product.dimensions.height,
                                })}
                              </span>
                            </div>

                            <div className="mt-3.5 flex items-center gap-2">
                              <Link
                                href={`/products/${hotspot.product.slug}`}
                                onClick={onClose}
                                className="flex-1 py-2 px-3 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 transition-colors text-center"
                              >
                                Lihat Detail
                              </Link>
                              <button
                                type="button"
                                disabled={
                                  (hotspot.variant ?? hotspot.product.defaultVariant)
                                    .stock <= 0 ||
                                  mutatingVariantIds.includes(
                                    (hotspot.variant ?? hotspot.product.defaultVariant)
                                      .id
                                  )
                                }
                                onClick={async () => {
                                  const chosenVariant =
                                    hotspot.variant ??
                                    hotspot.product.defaultVariant;
                                  const res = await addItem({
                                    variantId: chosenVariant.id,
                                    quantity: 1,
                                    includeAssembly: false,
                                    productName: hotspot.product.name,
                                  });
                                  if (res.redirectedToLogin) {
                                    onClose();
                                  }
                                }}
                                className="py-2 px-3.5 bg-[#1E3A2B] hover:bg-[#152a1f] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-45 disabled:cursor-not-allowed"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Beli</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 px-2 py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#1E3A2B]" />
                    <span>
                      Klik nomor pin pada foto ruangan untuk inspeksi produk
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900 truncate">
                    {activeScene.name}
                  </span>
                </div>
              </div>

              {/* Room Concept Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E3A2B]">
                  <Compass className="w-4 h-4" />
                  <span>Konsep Tata Letak &amp; Sirkulasi</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
                  {activeScene.name}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {activeScene.description}
                </p>

                <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1 bg-[#F6F7F9] p-3.5 rounded-2xl">
                    <span className="text-gray-400 block font-medium">
                      Dimensi Ruang
                    </span>
                    <span className="font-bold text-gray-900">
                      {activeScene.dimensionsLabel}
                    </span>
                  </div>
                  <div className="space-y-1 bg-[#F6F7F9] p-3.5 rounded-2xl">
                    <span className="text-gray-400 block font-medium">
                      Produk Terpasang
                    </span>
                    <span className="font-bold text-gray-900">
                      {sceneHotspots.length} Furnitur Multifungsi
                    </span>
                  </div>
                  <div className="space-y-1 bg-[#F6F7F9] p-3.5 rounded-2xl">
                    <span className="text-gray-400 block font-medium">
                      Benefit Paket
                    </span>
                    <span className="font-bold text-emerald-700">
                      Diskon Bundle 10%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Room Checklist & Bundle */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-100 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h3 className="font-bold text-base text-gray-900">
                    Furnitur Terpasang ({sceneHotspots.length})
                  </h3>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                    Hemat 10%
                  </span>
                </div>

                <div className="space-y-3.5">
                  {sceneHotspots.map((item, idx) => {
                    const isHighlighted =
                      hoveredHotspotId === item.id ||
                      activeHotspotId === item.id;
                    const priceIdr =
                      item.variant?.price ?? item.product.basePrice;
                    const thumbUrl =
                      item.variant?.imageUrl ??
                      item.product.defaultVariant.imageUrl;

                    return (
                      <div
                        key={`list-${item.id}`}
                        onMouseEnter={() => setHoveredHotspotId(item.id)}
                        onMouseLeave={() => setHoveredHotspotId(null)}
                        onClick={() => setActiveHotspotId(item.id)}
                        className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 group ${
                          isHighlighted
                            ? 'border-[#1E3A2B] bg-[#F6F7F9] shadow-xs'
                            : 'border-gray-100 hover:border-gray-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-6 h-6 rounded-full bg-gray-100 group-hover:bg-[#1E3A2B] group-hover:text-white transition-colors flex items-center justify-center text-[11px] font-bold text-gray-700 shrink-0">
                            {idx + 1}
                          </div>

                          <div className="w-13 h-13 rounded-xl bg-[#F6F7F9] border border-gray-100 shrink-0 overflow-hidden relative">
                            <ImageWithSkeleton
                              src={thumbUrl}
                              alt={item.product.name}
                              objectFit="cover"
                              sizes="52px"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-xs text-gray-900 group-hover:text-[#1E3A2B] transition-colors line-clamp-1">
                              {item.product.name}
                            </h4>
                            <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                              {formatDimensions({
                                length:
                                  item.variant?.lengthCm ??
                                  item.product.dimensions.length,
                                width:
                                  item.variant?.widthCm ??
                                  item.product.dimensions.width,
                                height:
                                  item.variant?.heightCm ??
                                  item.product.dimensions.height,
                              })}
                            </div>
                            <div className="text-xs font-bold text-gray-950 mt-1">
                              {formatPrice(priceIdr)}
                            </div>
                          </div>
                        </div>

                        <Link
                          href={`/products/${item.product.slug}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                          }}
                          className="w-8 h-8 rounded-xl bg-[#F6F7F9] hover:bg-[#1E3A2B] text-gray-700 hover:text-white transition-colors flex items-center justify-center shrink-0 shadow-2xs"
                          title={`Detail ${item.product.name}`}
                          aria-label={`Detail ${item.product.name}`}
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    );
                  })}
                </div>

                {/* Bundle Summary Box */}
                <div className="p-5 rounded-2xl bg-[#F6F7F9] border border-gray-100/80 space-y-4">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Total Eceran ({sceneHotspots.length} item):</span>
                      <span className="line-through font-medium">
                        {formatPrice(totalBundleIdr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Diskon Paket Ruangan (10%):</span>
                      <span className="font-bold">
                        -{formatPrice(bundleDiscountIdr)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-gray-200/70 flex justify-between items-baseline">
                      <span className="font-bold text-sm text-gray-900">
                        Total Paket:
                      </span>
                      <span className="text-xl font-extrabold text-[#1E3A2B]">
                        {formatPrice(finalBundleIdr)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="buy-room-bundle-btn"
                    onClick={async () => {
                      const bundleItems = sceneHotspots
                        .filter(
                          (h) =>
                            (h.variant ?? h.product.defaultVariant).stock > 0
                        )
                        .map((h) => ({
                          variantId: (h.variant ?? h.product.defaultVariant).id,
                          quantity: 1,
                          includeAssembly: false,
                          productName: h.product.name,
                        }));

                      const res = await addItemsBatch(bundleItems, {
                        label: `Paket "${activeScene.name}"`,
                        redirectToCart: true,
                      });
                      if (res.ok || res.redirectedToLogin) {
                        onClose();
                      }
                    }}
                    className="w-full py-3.5 px-6 rounded-full bg-[#1E3A2B] hover:bg-[#152a1f] text-white text-xs sm:text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Beli Seluruh Paket</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <div className="pt-2 border-t border-gray-200/60 space-y-1.5 text-[11px] text-gray-500">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1E3A2B] shrink-0" />
                      <span>Garansi 2 Tahun Resmi Ruma</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-3.5 h-3.5 text-[#1E3A2B] shrink-0" />
                      <span>Pengiriman BlindVan Terlindungi</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wrench className="w-3.5 h-3.5 text-[#1E3A2B] shrink-0" />
                      <span>Opsi Perakitan Teknisi Tersedia</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Architect Tips */}
          <div className="pt-10 border-t border-gray-100 space-y-8">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A2B]">
                Panduan Arsitek &amp; Desainer
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Prinsip Penataan Ruang Hemat Tempat
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#F6F7F9] p-6 sm:p-7 rounded-3xl border border-gray-100 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-[#1E3A2B] font-bold shadow-2xs">
                  01
                </div>
                <h4 className="font-bold text-gray-900 text-base">
                  Zonasi Vertikal Bebas Lantai
                </h4>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Memanfaatkan dinding untuk meja lipat gantung NookDesk dan rak
                  membebaskan luas lantai hingga 40%, membuat ruangan terasa
                  leluasa.
                </p>
              </div>

              <div className="bg-[#F6F7F9] p-6 sm:p-7 rounded-3xl border border-gray-100 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-[#1E3A2B] font-bold shadow-2xs">
                  02
                </div>
                <h4 className="font-bold text-gray-900 text-base">
                  Penyimpanan Terselubung
                </h4>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Gunakan ruang kosong di bawah kasur dengan mekanisme hidrolik
                  LiftBed untuk menyimpan koper dan barang musiman.
                </p>
              </div>

              <div className="bg-[#F6F7F9] p-6 sm:p-7 rounded-3xl border border-gray-100 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-[#1E3A2B] font-bold shadow-2xs">
                  03
                </div>
                <h4 className="font-bold text-gray-900 text-base">
                  Sirkulasi Minimum 70 cm
                </h4>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Setiap kombinasi furnitur telah dihitung dimensi transisinya
                  agar jalur keluar masuk tetap lega tanpa sudut mati.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
