'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArmchairRoomIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  SparkleBadgeIcon,
} from '@/components/ui/RumaIcons';
import { motion } from 'motion/react';
import { formatRupiah } from '@/lib/formatters';
import type { RoomWithHotspots } from '@/types/catalog';

interface HeroSectionProps {
  rooms: RoomWithHotspots[];
  onOpenRooms: (roomSlug?: string) => void;
}

const CUSTOMER_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
];

export function HeroSection({ rooms, onOpenRooms }: HeroSectionProps) {
  const [prevRooms, setPrevRooms] = useState<RoomWithHotspots[]>(rooms);
  const [roomsQueue, setRoomsQueue] = useState<RoomWithHotspots[]>(rooms);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [offsetPx, setOffsetPx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  if (prevRooms !== rooms) {
    setPrevRooms(rooms);
    setRoomsQueue(rooms);
    setIsTransitioning(false);
    setOffsetPx(0);
  }

  const handleNextRoom = useCallback(() => {
    if (isTransitioning || roomsQueue.length <= 1) return;
    if (!cardRef.current || cardRef.current.offsetWidth === 0) return;
    const cardWidth = cardRef.current.offsetWidth;
    const gap =
      typeof window !== 'undefined' && window.innerWidth >= 640 ? 20 : 16;
    const step = cardWidth + gap;

    setIsTransitioning(true);
    setOffsetPx(-step);

    setTimeout(() => {
      setRoomsQueue((prev) =>
        prev.length > 1 ? [...prev.slice(1), prev[0]] : prev
      );
      setIsTransitioning(false);
      setOffsetPx(0);
    }, 650);
  }, [isTransitioning, roomsQueue.length]);

  const handlePrevRoom = useCallback(() => {
    if (isTransitioning || roomsQueue.length <= 1) return;
    if (!cardRef.current || cardRef.current.offsetWidth === 0) return;
    const cardWidth = cardRef.current.offsetWidth;
    const gap =
      typeof window !== 'undefined' && window.innerWidth >= 640 ? 20 : 16;
    const step = cardWidth + gap;

    setRoomsQueue((prev) =>
      prev.length > 1
        ? [prev[prev.length - 1], ...prev.slice(0, prev.length - 1)]
        : prev
    );
    setIsTransitioning(false);
    setOffsetPx(-step);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsTransitioning(true);
        setOffsetPx(0);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 650);
      });
    });
  }, [isTransitioning, roomsQueue.length]);

  useEffect(() => {
    if (isHovered || roomsQueue.length <= 1) return;
    const timer = setInterval(() => {
      handleNextRoom();
    }, 4500);
    return () => clearInterval(timer);
  }, [isHovered, handleNextRoom, roomsQueue.length]);

  return (
    <section className="relative pt-4 sm:pt-8 md:pt-14 pb-7 sm:pb-12 md:pb-24 lg:pb-28 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto overflow-hidden">
      {/* Subtle decorative dot pattern */}
      <div
        className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none opacity-25"
        aria-hidden="true"
      >
        <svg width="120" height="60" viewBox="0 0 120 60" fill="none">
          <circle cx="25" cy="12" r="3" fill="#9CA3AF" />
          <circle cx="45" cy="8" r="2.5" fill="#D1D5DB" />
          <circle cx="65" cy="14" r="3" fill="#9CA3AF" />
          <circle cx="85" cy="10" r="3" fill="#D1D5DB" />
          <circle cx="35" cy="28" r="3.5" fill="#9CA3AF" />
          <circle cx="55" cy="24" r="3" fill="#D1D5DB" />
          <circle cx="75" cy="30" r="3.5" fill="#9CA3AF" />
          <circle cx="95" cy="26" r="2.5" fill="#D1D5DB" />
          <circle cx="40" cy="46" r="3" fill="#9CA3AF" />
          <circle cx="60" cy="48" r="2.5" fill="#D1D5DB" />
          <circle cx="80" cy="44" r="3" fill="#9CA3AF" />
        </svg>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-10 items-center relative z-10">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="lg:col-span-5 space-y-3 sm:space-y-5 md:space-y-8"
        >
          {/* Pill Badge */}
          <div className="relative inline-block">
            <div className="inline-flex items-center gap-2 md:gap-2.5 px-3 py-1 md:px-4 md:py-2 rounded-full bg-white/90 shadow-2xs border border-[#DB9558]/30">
              <span className="w-5 h-5 md:w-7 md:h-7 rounded-full bg-[#FCF9EA] flex items-center justify-center text-[#DB9558] shrink-0">
                <ArmchairRoomIcon className="w-3 h-3 md:w-3.5 md:h-3.5" />
              </span>
              <span className="text-[11px] sm:text-xs md:text-sm font-semibold text-[#1A241E] tracking-tight">
                The Best Online Furniture Store
              </span>
            </div>

            <div
              className="hidden sm:block absolute -top-3 -right-3 pointer-events-none text-[#DB9558]"
              aria-hidden="true"
            >
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M12 2V6M12 18V22M2 12H6M18 12H22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93" />
              </svg>
            </div>
          </div>

          {/* Main Headline */}
          <div className="space-y-2 md:space-y-4 max-w-xl">
            <h1 className="text-2xl leading-tight sm:text-4xl md:text-5xl lg:text-[54px] md:leading-[1.12] font-black text-[#1A241E] tracking-tight">
              Explore Our <span className="text-[#1A241E]">Modern</span>
              <br />
              <span className="text-[#1A241E]">Furniture Collection</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-lg line-clamp-3 md:line-clamp-none text-[#4B5563] leading-relaxed font-normal">
              Platform e-commerce furnitur spesialis apartemen studio dan kamar
              kos. Setiap produk dirancang dengan dimensi presisi, mekanisme
              lipat hidrolik, dan ruang simpan rahasia tanpa kompromi estetika
              Japandi.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-row items-center gap-2 md:gap-6 pt-0.5 md:pt-1">
            <Link
              href="/catalog"
              className="px-4 py-2.5 md:px-8 md:py-3.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs md:text-base flex items-center justify-center gap-1.5 md:gap-2.5 shadow-sm hover:shadow-md transition-all active:scale-[0.98] group whitespace-nowrap"
            >
              <span>Shop Now</span>
              <ArrowRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
            </Link>

            <button
              type="button"
              onClick={() => onOpenRooms()}
              className="px-4 py-2.5 md:px-0 md:py-0 rounded-full border border-[#E5E7EB] bg-white md:border-0 md:bg-transparent inline-flex items-center justify-center gap-1.5 text-xs md:text-base font-bold text-[#1A241E] hover:text-[#DB9558] md:underline md:underline-offset-4 cursor-pointer transition-colors whitespace-nowrap"
            >
              <SparkleBadgeIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#DB9558]" />
              <span>Shop by Room</span>
            </button>
          </div>

          {/* Customer Social Proof */}
          <div className="flex items-center gap-3 md:gap-4 pt-1 md:pt-2">
            <div className="flex items-center">
              {CUSTOMER_AVATARS.map((src, idx) => (
                <div
                  key={src}
                  className={`relative w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-white overflow-hidden shadow-2xs ${
                    [
                      'bg-[#D97706]',
                      'bg-[#334155]',
                      'bg-[#047857]',
                      'bg-[#DB9558]',
                    ][idx] ?? 'bg-[#1A241E]'
                  } ${idx > 0 ? '-ml-2 md:-ml-2.5' : ''}`}
                >
                  <Image
                    src={src}
                    alt={`Pelanggan Ruma ${idx + 1}`}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
              ))}
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#DB9558] text-white font-extrabold flex items-center justify-center -ml-2 md:-ml-2.5 border-2 border-white shadow-2xs text-xs md:text-sm relative z-10">
                +
              </div>
            </div>

            <div className="space-y-0 md:space-y-0.5">
              <div className="text-sm md:text-base font-black text-[#1A241E] tracking-tight">
                4.9 Ratings+
              </div>
              <div className="text-[11px] md:text-xs text-[#6B7280] font-medium">
                Trusted by 50k+ Customers
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Mobile 2-Col Room Grid + Desktop Auto-swapping Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
          className="lg:col-span-7 relative overflow-hidden select-none py-0.5 md:py-1"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Mobile (< 768px): 2-Column Side-by-Side Hero Room Cards */}
          <div className="grid grid-cols-2 gap-2.5 md:hidden">
            {rooms.slice(0, 2).map((room, index) => (
              <div
                key={`hero-mobile-${room.id}`}
                onClick={() => onOpenRooms(room.slug)}
                className="bg-white rounded-2xl border border-[#F3F4F6] shadow-xs p-2.5 flex flex-col justify-between cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden relative bg-[#F3F4F6]">
                  <Image
                    src={room.coverImageUrl}
                    alt={room.name}
                    fill
                    preload={index === 0}
                    sizes="46vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-black/10 pointer-events-none" />

                  {room.hotspots.map((spot) => {
                    if (!spot.product) return null;
                    return (
                      <Link
                        key={`mob-spot-${spot.id}`}
                        href={`/products/${spot.product.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          top: `${spot.yPercent}%`,
                          left: `${spot.xPercent}%`,
                        }}
                        className="absolute z-10 w-4 h-4 rounded-full bg-white/60 backdrop-blur-xs flex items-center justify-center border border-white shadow-sm"
                        aria-label={`Lihat ${spot.product.name}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      </Link>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-2 px-0.5">
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-[#1A241E] tracking-tight truncate">
                      {room.roomType}
                    </h3>
                    <p className="text-[10px] text-[#6B7280] font-medium truncate">
                      {room.dimensionsLabel || `${room.hotspots.length} Produk`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenRooms(room.slug);
                    }}
                    className="w-7 h-7 rounded-full bg-[#1A241E] text-white flex items-center justify-center shrink-0 shadow-xs"
                    aria-label={`Jelajahi ${room.roomType}`}
                  >
                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop (>= 768px): Auto-swapping Room Carousel */}
          <div className="hidden md:block">
            <div
              className="flex items-stretch gap-4 sm:gap-5"
              style={{
                transform: `translateX(${offsetPx}px)`,
                transition: isTransitioning
                  ? 'transform 650ms cubic-bezier(0.2, 0.9, 0.3, 1)'
                  : 'none',
                willChange: 'transform',
              }}
            >
              {roomsQueue.map((room, index) => {
                const isFirst = index === 0;
                const isSecond = index === 1;

                return (
                  <div
                    key={room.id}
                    ref={isFirst ? cardRef : undefined}
                    onClick={() => {
                      if (isSecond) handleNextRoom();
                    }}
                    className={`w-[82%] sm:w-[68%] lg:w-[66%] shrink-0 bg-white rounded-3xl border border-[#F3F4F6] shadow-xs hover:shadow-md p-3.5 sm:p-4 relative flex flex-col justify-between transition-all ${
                      isSecond ? 'cursor-pointer hover:border-[#E5E7EB]' : ''
                    }`}
                  >
                    {/* Image Stage with DB Hotspots */}
                    <div className="w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden relative group/stage bg-[#F3F4F6]">
                      <Image
                        src={room.coverImageUrl}
                        alt={room.name}
                        fill
                        preload={isFirst}
                        sizes="(max-width: 1024px) 85vw, 45vw"
                        className="object-cover transition-transform duration-700 group-hover/stage:scale-105"
                      />

                      <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-black/10 pointer-events-none" />

                      {/* Hotspots from PostgreSQL */}
                      {room.hotspots.map((spot, spotIdx) => {
                        if (!spot.product) return null;
                        const priceIdr =
                          spot.variant?.price ?? spot.product.basePrice;
                        const showCallout = spotIdx === 0;

                        return (
                          <div
                            key={spot.id}
                            className="absolute z-20 group/pin"
                            style={{
                              top: `${spot.yPercent}%`,
                              left: `${spot.xPercent}%`,
                            }}
                          >
                            <Link
                              href={`/products/${spot.product.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className="w-6 sm:w-7 h-6 sm:h-7 rounded-full bg-white/45 hover:bg-white/85 backdrop-blur-xs flex items-center justify-center border-2 border-white shadow-md transition-all hover:scale-110"
                              title={spot.note ?? spot.product.name}
                              aria-label={`Lihat ${spot.product.name}`}
                            >
                              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping absolute opacity-75" />
                              <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-white group-hover/pin:bg-[#DB9558] transition-colors relative z-10" />
                            </Link>

                            {showCallout && (
                              <Link
                                href={`/products/${spot.product.slug}`}
                                onClick={(e) => e.stopPropagation()}
                                className="hidden sm:inline-flex absolute -top-6 left-7 bg-[#FCF9EA] hover:bg-[#FEF3C7] backdrop-blur-md text-[#1A241E] text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-[#FDE68A] shadow-md whitespace-nowrap transition-transform hover:scale-105"
                              >
                                {formatRupiah(priceIdr)}
                              </Link>
                            )}

                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/pin:flex flex-col items-center z-30 pointer-events-none">
                              <div className="bg-[#1A241E] text-white text-[10px] font-bold py-1 px-2.5 rounded-lg whitespace-nowrap shadow-xl border border-white/10 text-center">
                                <div>{spot.note ?? spot.product.name}</div>
                                <div className="text-[#DB9558] font-semibold">
                                  {formatRupiah(priceIdr)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between pt-3.5 sm:pt-4 px-1">
                      <div className="truncate pr-2">
                        <h3 className="text-lg sm:text-xl font-black text-[#1A241E] tracking-tight truncate">
                          {room.roomType}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-0.5 truncate">
                          {room.dimensionsLabel
                            ? `${room.dimensionsLabel} • ${room.hotspots.length} Produk`
                            : `${room.hotspots.length} Produk Terkurasi`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenRooms(room.slug);
                        }}
                        className="w-11 sm:w-12 h-11 sm:h-12 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white flex items-center justify-center shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                        title={`Jelajahi ${room.roomType}`}
                        aria-label={`Jelajahi ${room.roomType}`}
                      >
                        <ArrowUpRightIcon className="w-5 sm:w-6 h-5 sm:h-6" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-3 pt-5 pl-1">
              <button
                type="button"
                onClick={handlePrevRoom}
                className="w-11 sm:w-12 h-11 sm:h-12 rounded-full bg-white hover:bg-[#FCFBF8] border border-[#E5E7EB] text-[#1A241E] flex items-center justify-center shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95"
                title="Koleksi Ruangan Sebelumnya"
                aria-label="Previous Room"
              >
                <ArrowLeftIcon className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNextRoom}
                className="w-11 sm:w-12 h-11 sm:h-12 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white flex items-center justify-center shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95 font-black"
                title="Koleksi Ruangan Berikutnya"
                aria-label="Next Room"
              >
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
