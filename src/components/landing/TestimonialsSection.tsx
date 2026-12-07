'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Quote, Star } from 'lucide-react';

const TESTIMONIAL_SLIDES = [
  {
    page: 0,
    testimonials: [
      {
        id: 'testi-1',
        name: 'Leslie Alexander',
        role: 'Architecture',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        text: 'Proporsi furnitur kompak Ruma sangat presisi untuk apartemen studio. Fitur Smart Dimension Filter membantu memilih ukuran yang pas tanpa menyempitkan jalur jalan.',
      },
      {
        id: 'testi-2',
        name: 'Jenny Wilson',
        role: 'Interior Designer',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        text: 'Material kayu solid mahoni dan finishing HPL anti-goresnya terasa kokoh. Engsel lipatnya halus dan estetikanya sangat cocok untuk hunian Japandi modern.',
      },
    ],
  },
  {
    page: 1,
    testimonials: [
      {
        id: 'testi-3',
        name: 'Robert Fox',
        role: 'Product Designer',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        text: 'Desain furnitur modular Ruma sangat presisi untuk apartemen studio. Material kayu solid dan engsel transformasinya kokoh dan sangat fungsional.',
      },
      {
        id: 'testi-4',
        name: 'Dian Sastrowardoyo',
        role: 'Urban Architect',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
        text: 'Proporsi dimensi furnitur benar-benar dipikirkan matang. Fitur Shop by Room membantu klien saya melihat skala ruangan sebelum memesan.',
      },
    ],
  },
  {
    page: 2,
    testimonials: [
      {
        id: 'testi-5',
        name: 'Michael Vance',
        role: 'Studio Owner',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        text: 'Pengiriman kargo dengan packing kayu sampai di kos dengan selamat tanpa cacat. Perakitan di tempat juga sangat cepat dan rapi.',
      },
      {
        id: 'testi-6',
        name: 'Sarah Jenkins',
        role: 'Home Stylist',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
        text: 'Estetika minimalis Japandi berpadu sempurna dengan fungsionalitas ruang terbatas. Koleksi kursi dan mejanya memberikan kehangatan alami.',
      },
    ],
  },
  {
    page: 3,
    testimonials: [
      {
        id: 'testi-7',
        name: 'Aris Pratama',
        role: 'Property Developer',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
        text: 'Pilihan terbaik untuk furnish unit kos eksklusif. Penghuni sangat terkesan dengan sofa bed transformasi dan meja lipat dinding hemat tempat.',
      },
      {
        id: 'testi-8',
        name: 'Nadya Putri',
        role: 'Freelance Illustrator',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
        text: 'Meja kerja lipatnya mengubah sudut sempit kamar saya menjadi studio kerja yang sangat nyaman, rapi, dan menunjang produktivitas setiap hari.',
      },
    ],
  },
  {
    page: 4,
    testimonials: [
      {
        id: 'testi-9',
        name: 'David Chen',
        role: 'Interior Consultant',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
        text: 'Katalog Ruma adalah referensi utama saya saat menata hunian mikro. Kualitas finishing kayu dan pilihan kainnya sangat tahan lama dan berkelas.',
      },
      {
        id: 'testi-10',
        name: 'Amanda Kurnia',
        role: 'Minimalist Enthusiast',
        rating: 5.0,
        avatar:
          'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80',
        text: 'Saya sangat menyukai filosofi hemat ruangnya. Ruangan terasa jauh lebih lapang dan bebas sumpek tanpa mengorbankan kenyamanan sama sekali.',
      },
    ],
  },
];

export function TestimonialsSection() {
  const [activePage, setActivePage] = useState(0);

  return (
    <section
      id="testimonials-section"
      className="w-full bg-[#FAFAF7] border-b border-[#F3F4F6]"
    >
      <div className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="flex items-center justify-center gap-2 mb-2.5 sm:mb-3">
            <span className="w-5 sm:w-6 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
            <span className="text-xs sm:text-sm font-bold text-[#DB9558] tracking-wide">
              Testimonial
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#1A241E] tracking-tight leading-tight">
            What <span className="text-[#1A241E]">Our Clients Say</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {TESTIMONIAL_SLIDES[activePage].testimonials.map((item) => (
            <div
              key={item.id}
              className="relative bg-white rounded-3xl border border-[#F3F4F6] p-6 sm:p-8 pt-7 sm:pt-8 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div
                className="absolute top-0 left-0 w-28 sm:w-32 h-28 sm:h-32 bg-[#1A241E] rounded-br-[60px] sm:rounded-br-[70px] pointer-events-none z-0"
                aria-hidden="true"
              />

              <div>
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden ring-4 ring-white bg-[#1A241E] text-white shadow-xs shrink-0">
                      <Image
                        src={item.avatar}
                        alt={item.name}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-black text-[#1A241E] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6B7280] font-medium">
                        {item.role}
                      </p>
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <div className="flex items-center gap-0.5 text-[#F59E0B]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#F59E0B] text-[#F59E0B]"
                            />
                          ))}
                        </div>
                        <span className="text-xs sm:text-sm font-black text-[#1A241E] ml-1">
                          {item.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#FCF9EA] flex items-center justify-center shrink-0 shadow-xs">
                    <Quote className="w-4 h-4 sm:w-5 sm:h-5 text-[#DB9558] fill-[#DB9558]" />
                  </div>
                </div>

                <p className="relative z-10 text-sm sm:text-base text-[#4B5563] leading-relaxed mt-6 sm:mt-7 font-normal">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 5 Pagination Dots */}
        <div className="flex items-center justify-center gap-2 mt-10 sm:mt-12">
          {TESTIMONIAL_SLIDES.map((slide, idx) => (
            <button
              key={slide.page}
              type="button"
              onClick={() => setActivePage(idx)}
              aria-label={`Slide ulasan ${idx + 1}`}
              className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                activePage === idx
                  ? 'w-8 bg-[#1A241E]'
                  : 'w-6 bg-[#D1D5DB] hover:bg-[#9CA3AF]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
