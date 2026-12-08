'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CartBagIcon,
  CloseIcon,
  CompassIcon,
  RulerDimensionIcon,
  ShieldWarrantyIcon,
  TruckDeliveryIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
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
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevInitialSlug, setPrevInitialSlug] = useState(initialRoomSlug);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialRoomSlug || rooms[0]?.slug || 'studio'
  );
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');

  if (prevIsOpen !== isOpen || prevInitialSlug !== initialRoomSlug) {
    setPrevIsOpen(isOpen);
    setPrevInitialSlug(initialRoomSlug);
    if (isOpen && initialRoomSlug) {
      setSelectedSlug(initialRoomSlug);
      setActiveHotspotId(null);
    }
  }

  const activeScene = useMemo(() => {
    return rooms.find((r) => r.slug === selectedSlug) ?? rooms[0] ?? null;
  }, [rooms, selectedSlug]);

  if (!isOpen || !activeScene) return null;

  const sceneHotspots = activeScene.hotspots.filter(
    (h): h is RoomHotspotItem & { product: NonNullable<RoomHotspotItem['product']> } =>
      Boolean(h.product)
  );
  const activeHotspot =
    sceneHotspots.find((h) => h.id === activeHotspotId) ?? null;

  const discountPercent = activeScene.bundleDiscountPercent ?? 10;
  const totalBundleIdr = sceneHotspots.reduce(
    (sum, item) => sum + (item.variant?.price ?? item.product.basePrice),
    0
  );
  const bundleDiscountIdr = Math.round(
    totalBundleIdr * (discountPercent / 100)
  );
  const finalBundleIdr = totalBundleIdr - bundleDiscountIdr;
  const availableBundleItems = sceneHotspots.filter(
    (h) => (h.variant ?? h.product.defaultVariant).stock > 0
  );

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
      <div className="min-h-screen bg-white text-[#1A241E]">
        {/* Top Header Bar */}
        <div className="sticky top-0 z-40 border-b border-[#F3F4F6] bg-white/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-[#6B7280] overflow-x-auto py-0.5">
              <span className="font-bold text-[#1A241E]">Ruma Interior</span>
              <span className="text-[#D1D5DB]">/</span>
              <span className="text-[#4B5563]">Shop by Room</span>
              <span className="text-[#D1D5DB]">/</span>
              <span className="font-semibold text-[#DB9558] truncate">
                {activeScene.roomType}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Currency Switcher */}
              <div className="inline-flex items-center bg-[#FCFBF8] border border-[#F3F4F6] p-0.5 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setCurrency('IDR')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    currency === 'IDR'
                      ? 'bg-white text-[#1A241E] shadow-xs font-bold'
                      : 'text-[#6B7280] hover:text-[#1A241E]'
                  }`}
                >
                  IDR (Rp)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-white text-[#1A241E] shadow-xs font-bold'
                      : 'text-[#6B7280] hover:text-[#1A241E]'
                  }`}
                >
                  USD ($)
                </button>
              </div>

              <button
                type="button"
                id="close-shop-by-room-btn"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#1A241E] text-xs font-bold transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10 sm:space-y-14">
          <div className="space-y-3 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1A241E] tracking-tight leading-[1.15]">
              Shop by Room — Solusi Interior Hunian Terbatas
            </h1>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-2xl">
              Eksplorasi tata letak furnitur multifungsi pada ruangan nyata
              berukuran kompak. Klik pin bernomor pada foto ruangan untuk
              memeriksa dimensi dan melihat detail produk.
            </p>
          </div>

          {/* Room Tabs */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pb-2 border-b border-[#F3F4F6]">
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
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'bg-[#FCFBF8] border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#1A241E]'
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
              <div className="bg-[#FCFBF8] p-3 sm:p-5 rounded-3xl border border-[#F3F4F6] shadow-xs">
                <div className="relative rounded-2xl aspect-16/10 bg-[#F3F4F6] select-none">
                  <div className="absolute inset-0 rounded-2xl overflow-hidden">
                    <ImageWithSkeleton
                      src={activeScene.coverImageUrl}
                      alt={activeScene.name}
                      objectFit="cover"
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      preload
                    />
                  </div>

                  {/* Hotspot Pins */}
                  {sceneHotspots.map((hotspot, idx) => {
                    const isSelected = activeHotspotId === hotspot.id;
                    const isHovered = hoveredHotspotId === hotspot.id;

                    return (
                      <div
                        key={hotspot.id}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                          isSelected ? 'z-30' : 'z-10'
                        }`}
                        style={{
                          left: `${hotspot.xPercent}%`,
                          top: `${hotspot.yPercent}%`,
                        }}
                      >
                        <button
                          type="button"
                          id={`hotspot-pin-${hotspot.id}`}
                          onClick={() =>
                            setActiveHotspotId(isSelected ? null : hotspot.id)
                          }
                          onMouseEnter={() => setHoveredHotspotId(hotspot.id)}
                          onMouseLeave={() => setHoveredHotspotId(null)}
                          className="relative block w-8 h-8 group focus:outline-hidden cursor-pointer"
                          title={hotspot.note ?? hotspot.product.name}
                          aria-label={`Lihat ${hotspot.note ?? hotspot.product.name}`}
                        >
                          <span className="animate-ping absolute inset-0 inline-flex h-full w-full rounded-full bg-[#DB9558] opacity-50" />
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg border-2 border-white transition-all duration-200 ${
                              isSelected || isHovered
                                ? 'bg-[#DB9558] scale-115 ring-3 ring-[#DB9558]/30'
                                : 'bg-[#1A241E] hover:scale-110'
                            }`}
                          >
                            <span className="text-[11px] font-extrabold">
                              {idx + 1}
                            </span>
                          </div>
                        </button>
                      </div>
                    );
                  })}

                  {/* Active Hotspot Tooltip */}
                  {activeHotspot && (() => {
                    const priceIdr =
                      activeHotspot.variant?.price ??
                      activeHotspot.product.basePrice;
                    const thumbUrl =
                      activeHotspot.variant?.imageUrl ??
                      activeHotspot.product.defaultVariant.imageUrl;
                    const chosenVariant =
                      activeHotspot.variant ??
                      activeHotspot.product.defaultVariant;

                    const verticalPositionClass =
                      activeHotspot.yPercent < 50
                        ? 'top-full mt-3'
                        : 'bottom-full mb-3';
                    const desktopHorizontalClass =
                      activeHotspot.xPercent < 28
                        ? 'sm:left-0 sm:translate-x-0'
                        : activeHotspot.xPercent > 72
                          ? 'sm:right-0 sm:left-auto sm:translate-x-0'
                          : 'sm:left-1/2 sm:-translate-x-1/2';

                    return (
                      <div
                        className="absolute left-0 right-0 top-[var(--pin-y)] translate-x-0 -translate-y-1/2 h-8 sm:left-[var(--pin-x)] sm:right-auto sm:-translate-x-1/2 sm:w-8 z-40 pointer-events-none"
                        style={
                          {
                            '--pin-x': `${activeHotspot.xPercent}%`,
                            '--pin-y': `${activeHotspot.yPercent}%`,
                          } as CSSProperties
                        }
                      >
                        <div
                          id={`hotspot-tooltip-${activeHotspot.id}`}
                          className={`pointer-events-auto absolute z-40 left-1/2 -translate-x-1/2 w-[min(320px,calc(100vw-3rem))] sm:w-72 ${verticalPositionClass} ${desktopHorizontalClass} bg-white rounded-2xl shadow-xl p-4 border border-[#E5E7EB] text-xs animate-in fade-in zoom-in-95 duration-150 select-text`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveHotspotId(null);
                            }}
                            className="absolute top-3 right-3 text-[#9CA3AF] hover:text-[#1A241E] p-1 rounded-full hover:bg-[#F3F4F6] cursor-pointer"
                            aria-label="Tutup tooltip"
                          >
                            <CloseIcon className="w-3.5 h-3.5" />
                          </button>

                          <div className="flex gap-3 items-start">
                            <div className="w-16 h-16 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] shrink-0 overflow-hidden relative">
                              <ImageWithSkeleton
                                src={thumbUrl}
                                alt={activeHotspot.product.name}
                                objectFit="cover"
                                sizes="64px"
                              />
                            </div>
                            <div className="min-w-0 flex-1 pr-4">
                              <span className="inline-block text-[10px] font-bold text-[#DB9558] bg-[#FFFBEB] px-2 py-0.5 rounded-full mb-1">
                                {activeHotspot.product.categoryName}
                              </span>
                              <h4 className="font-bold text-[#1A241E] text-xs leading-snug line-clamp-2">
                                {activeHotspot.product.name}
                              </h4>
                              <div className="font-extrabold text-sm text-[#1A241E] mt-1">
                                {formatPrice(priceIdr)}
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 text-[11px] text-[#4B5563] bg-[#FCFBF8] border border-[#F3F4F6] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 font-medium">
                            <RulerDimensionIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                            <span>
                              Dimensi:{' '}
                              {formatDimensions({
                                length:
                                  activeHotspot.variant?.lengthCm ??
                                  activeHotspot.product.dimensions.length,
                                width:
                                  activeHotspot.variant?.widthCm ??
                                  activeHotspot.product.dimensions.width,
                                height:
                                  activeHotspot.variant?.heightCm ??
                                  activeHotspot.product.dimensions.height,
                              })}
                            </span>
                          </div>

                          <div className="mt-3.5 flex items-center gap-2">
                            <Link
                              href={`/products/${activeHotspot.product.slug}`}
                              onClick={onClose}
                              className="flex-1 py-2 px-3 bg-white hover:bg-[#FCFBF8] border border-[#E5E7EB] rounded-xl text-xs font-semibold text-[#1A241E] transition-colors text-center"
                            >
                              Lihat Detail
                            </Link>
                            <button
                              type="button"
                              disabled={
                                chosenVariant.stock <= 0 ||
                                mutatingVariantIds.includes(chosenVariant.id)
                              }
                              onClick={async () => {
                                const res = await addItem({
                                  variantId: chosenVariant.id,
                                  quantity: 1,
                                  includeAssembly: false,
                                  productName: activeHotspot.product.name,
                                });
                                if (res.redirectedToLogin) {
                                  onClose();
                                }
                              }}
                              className="py-2 px-3.5 bg-[#1A241E] hover:bg-[#1A241E]/90 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-45 disabled:cursor-not-allowed"
                            >
                              <CartBagIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                              <span>Beli</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="mt-4 px-2 py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B7280]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#DB9558]" />
                    <span>
                      Klik nomor pin pada foto ruangan untuk inspeksi produk
                    </span>
                  </div>
                  <span className="font-semibold text-[#1A241E] truncate">
                    {activeScene.name}
                  </span>
                </div>
              </div>

              {/* Room Concept Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F3F4F6] shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#DB9558]">
                  <CompassIcon className="w-4 h-4" />
                  <span>Konsep Tata Letak &amp; Sirkulasi</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#1A241E] leading-snug">
                  {activeScene.name}
                </h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  {activeScene.description ||
                    'Tata letak ruang kompak terkurasi dengan kombinasi furnitur multifungsi RUMA.'}
                </p>

                <div className="pt-4 border-t border-[#F3F4F6] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1 bg-[#FCFBF8] border border-[#F3F4F6] p-3.5 rounded-2xl">
                    <span className="text-[#6B7280] block font-medium">
                      Dimensi Ruang
                    </span>
                    <span className="font-bold text-[#1A241E]">
                      {activeScene.dimensionsLabel || 'Ruang Kompak'}
                    </span>
                  </div>
                  <div className="space-y-1 bg-[#FCFBF8] border border-[#F3F4F6] p-3.5 rounded-2xl">
                    <span className="text-[#6B7280] block font-medium">
                      Produk Terpasang
                    </span>
                    <span className="font-bold text-[#1A241E]">
                      {sceneHotspots.length} Furnitur Multifungsi
                    </span>
                  </div>
                  <div className="space-y-1 bg-[#ECFDF5] border border-[#D1FAE5] p-3.5 rounded-2xl">
                    <span className="text-[#6B7280] block font-medium">
                      Benefit Paket
                    </span>
                    <span className="font-bold text-[#97A87A]">
                      {discountPercent > 0
                        ? `Diskon Bundle ${discountPercent}%`
                        : 'Paket Ruang Terkurasi'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Room Checklist & Bundle */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#F3F4F6] shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#F3F4F6]">
                  <h3 className="font-bold text-base text-[#1A241E]">
                    Furnitur Terpasang ({sceneHotspots.length})
                  </h3>
                  {discountPercent > 0 && (
                    <span className="text-xs font-bold text-[#97A87A] bg-[#ECFDF5] px-2.5 py-1 rounded-full border border-[#D1FAE5]">
                      Hemat {discountPercent}%
                    </span>
                  )}
                </div>

                {sceneHotspots.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-dashed border-[#E5E7EB] text-center text-xs text-[#6B7280]">
                    Belum ada produk terpasang pada inspirasi ruangan ini.
                  </div>
                ) : (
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
                            ? 'border-[#DB9558] bg-[#FCF9EA] shadow-xs'
                            : 'border-[#F3F4F6] hover:border-[#E5E7EB] bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-6 h-6 rounded-full bg-[#F3F4F6] group-hover:bg-[#1A241E] group-hover:text-white transition-colors flex items-center justify-center text-[11px] font-bold text-[#4B5563] shrink-0">
                            {idx + 1}
                          </div>

                          <div className="w-13 h-13 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] shrink-0 overflow-hidden relative">
                            <ImageWithSkeleton
                              src={thumbUrl}
                              alt={item.product.name}
                              objectFit="cover"
                              sizes="52px"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-xs text-[#1A241E] group-hover:text-[#DB9558] transition-colors line-clamp-1">
                              {item.product.name}
                            </h4>
                            <div className="text-[10px] text-[#6B7280] font-mono mt-0.5">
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
                            <div className="text-xs font-bold text-[#1A241E] mt-1">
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
                          className="w-8 h-8 rounded-xl bg-[#FCFBF8] hover:bg-[#1A241E] text-[#4B5563] hover:text-white transition-colors flex items-center justify-center shrink-0 shadow-2xs"
                          title={`Detail ${item.product.name}`}
                          aria-label={`Detail ${item.product.name}`}
                        >
                          <ArrowRightIcon className="w-4 h-4" />
                        </Link>
                      </div>
                    );
                  })}
                  </div>
                )}

                {/* Bundle Summary Box */}
                <div className="p-5 rounded-2xl bg-[#FCF9EA] border border-[#FDE68A]/70 space-y-4">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Total Eceran ({sceneHotspots.length} item):</span>
                      <span
                        className={
                          discountPercent > 0
                            ? 'line-through font-medium'
                            : 'font-medium'
                        }
                      >
                        {formatPrice(totalBundleIdr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#97A87A] font-medium">
                      <span>Diskon Paket Ruangan ({discountPercent}%):</span>
                      <span className="font-bold">
                        -{formatPrice(bundleDiscountIdr)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#FDE68A] flex justify-between items-baseline">
                      <span className="font-bold text-sm text-[#1A241E]">
                        Total Paket:
                      </span>
                      <span className="text-xl font-extrabold text-[#1A241E]">
                        {formatPrice(finalBundleIdr)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="buy-room-bundle-btn"
                    disabled={availableBundleItems.length === 0}
                    onClick={async () => {
                      const bundleItems = availableBundleItems.map((h) => ({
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
                    className="w-full py-3.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <CartBagIcon className="w-4 h-4 text-[#DB9558]" />
                    <span>Beli Seluruh Paket</span>
                    <ArrowRightIcon className="w-4 h-4 text-[#DB9558] group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <div className="pt-2 border-t border-[#FDE68A]/70 space-y-1.5 text-[11px] text-[#4B5563]">
                    <div className="flex items-center gap-2">
                      <ShieldWarrantyIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                      <span>Garansi 2 Tahun Resmi Ruma</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <TruckDeliveryIcon className="w-3.5 h-3.5 text-[#DB9558] shrink-0" />
                      <span>Pengiriman BlindVan Terlindungi</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <WrenchAssemblyIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                      <span>Opsi Perakitan Teknisi Tersedia</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Architect Tips */}
          <div className="pt-10 border-t border-[#F3F4F6] space-y-8">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#DB9558]">
                Panduan Arsitek &amp; Desainer
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
                Prinsip Penataan Ruang Hemat Tempat
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#FCFBF8] p-6 sm:p-7 rounded-3xl border border-[#F3F4F6] space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center text-[#DB9558] font-bold shadow-2xs">
                  01
                </div>
                <h4 className="font-bold text-[#1A241E] text-base">
                  Zonasi Vertikal Bebas Lantai
                </h4>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  Memanfaatkan dinding untuk meja lipat gantung NookDesk dan rak
                  membebaskan luas lantai hingga 40%, membuat ruangan terasa
                  leluasa.
                </p>
              </div>

              <div className="bg-[#FCFBF8] p-6 sm:p-7 rounded-3xl border border-[#F3F4F6] space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] flex items-center justify-center text-[#97A87A] font-bold shadow-2xs">
                  02
                </div>
                <h4 className="font-bold text-[#1A241E] text-base">
                  Penyimpanan Terselubung
                </h4>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  Gunakan ruang kosong di bawah kasur dengan mekanisme hidrolik
                  LiftBed untuk menyimpan koper dan barang musiman.
                </p>
              </div>

              <div className="bg-[#FCFBF8] p-6 sm:p-7 rounded-3xl border border-[#F3F4F6] space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center text-[#DB9558] font-bold shadow-2xs">
                  03
                </div>
                <h4 className="font-bold text-[#1A241E] text-base">
                  Sirkulasi Minimum 70 cm
                </h4>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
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
