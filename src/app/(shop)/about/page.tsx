import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ChevronRight, Home } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us — Cerita Pengrajin & Kualitas Lokal | Ruma.',
  description:
    'Mengenal kisah, material kayu solid bersertifikasi SVLK, dan proses pengerjaan tangan pengrajin lokal RUMA Furniture.',
};

export default function AboutUsPage() {
  return (
    <div className="bg-white min-h-screen text-[#18181B]">
      {/* 1. TOP BREADCRUMB HEADER */}
      <div className="border-b border-[#EAEAEA] bg-[#FAFAFA]/70 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav
            className="flex items-center gap-2 text-xs sm:text-sm text-[#71717A]"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="flex items-center gap-1.5 hover:text-[#1E3A2B] transition-colors font-medium"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span className="font-semibold text-[#18181B]">About Us</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* 2. OUR STORY HERO SECTION */}
        <section className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center justify-center gap-2.5 mb-4">
            <span className="w-6 h-0.5 bg-[#FAB836] rounded-full" />
            <span className="text-sm font-semibold text-[#52525B] tracking-wide">
              Our Story
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.15] text-[#18181B]">
            Crafted Comfort: <span className="text-[#1E3A2B]">Quality</span>
            <br />
            <span className="text-[#1E3A2B]">Materials, Enduring Designs</span>
          </h1>

          <p className="mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-[#52525B] max-w-3xl mx-auto leading-relaxed font-normal">
            Website furniture rumah ini dibuat dengan tangan terampil pengrajin
            lokal tanpa bahan import namun mampu bersaing yang berkualitas
            tinggi. Kami mendedikasikan setiap desain untuk menghadirkan
            kenyamanan sejati, memadukan kekayaan kayu solid Nusantara pilihan
            dengan rekayasa hemat ruang presisi anak bangsa yang ramah
            lingkungan, estetik, dan berdaya tahan lintas generasi.
          </p>

          {/* Signature & CEO Attribution */}
          <div className="mt-8 sm:mt-9 flex flex-col items-center justify-center">
            <div className="h-14 sm:h-16 flex items-center justify-center px-4 select-none">
              <svg
                viewBox="0 0 280 65"
                className="w-48 sm:w-56 h-auto text-[#27272A]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M15 45 C 10 20, 20 10, 28 22 C 34 30, 36 44, 42 25 C 46 16, 52 14, 56 26 C 60 38, 64 45, 72 32 C 78 22, 85 24, 88 34 C 92 46, 100 28, 106 30 C 112 32, 118 42, 128 35 C 135 30, 142 32, 148 40"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M140 18 C 150 12, 162 14, 168 25 C 172 34, 166 46, 175 42 C 182 38, 190 28, 198 32 C 205 35, 210 44, 218 36 C 226 28, 235 26, 244 32 C 255 40, 268 35, 275 28"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M25 48 C 65 42, 160 48, 265 44"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#18181B] mt-1">
              <span>Muhammad Arriza Risky</span>
              <span className="text-[#FAB836] text-base leading-none">•</span>
              <span className="text-[#71717A] font-medium">Founder &amp; CEO</span>
            </div>
          </div>
        </section>

        {/* 3. ARTISAN WORKSHOP PHOTO COLLAGE */}
        <section className="mt-12 sm:mt-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-stretch">
            <div className="md:col-span-6 lg:col-span-6">
              <div className="relative h-full min-h-[380px] sm:min-h-[480px] md:min-h-[520px] rounded-[28px] overflow-hidden bg-[#F4F4F5] border border-gray-100 shadow-2xs group">
                <Image
                  src="https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1200&q=85"
                  alt="Pengrajin kayu lokal Ruma Furniture mengamplas kayu solid dengan teliti"
                  fill
                  preload
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="bg-[#1E3A2B]/90 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
                    Pengrajin Lokal Indonesia
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-white/95 leading-relaxed drop-shadow-xs">
                    Setiap lekukan kayu diraba dan disempurnakan langsung dengan
                    ketelatenan tangan para artisan kayu berpengalaman.
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-6 lg:col-span-6 flex flex-col gap-5 sm:gap-6">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-[28px] overflow-hidden bg-[#F4F4F5] border border-gray-100 shadow-2xs group flex-1">
                <Image
                  src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=85"
                  alt="Pengoperasian mesin presisi pengeboran dan pembentukan kayu di workshop Ruma"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="bg-[#FAB836] text-[#18181B] text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-1 inline-block">
                    Presisi Ergonomis
                  </span>
                  <p className="text-xs text-white/90 font-medium line-clamp-1">
                    Ketelitian milimeter untuk sambungan furnitur kokoh tanpa
                    goyang.
                  </p>
                </div>
              </div>

              <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-[28px] overflow-hidden bg-[#F4F4F5] border border-gray-100 shadow-2xs group flex-1">
                <Image
                  src="https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=1200&q=85"
                  alt="Alat pengukur siku baja dan ketam kayu di atas meja kerja pengrajin kayu lokal"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="bg-white/90 backdrop-blur-xs text-[#18181B] text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-1 inline-block">
                    100% Kayu Solid Legal
                  </span>
                  <p className="text-xs text-white/90 font-medium line-clamp-1">
                    Kayu Mahoni &amp; Jati oven Nusantara bersertifikasi SVLK
                    tanpa bahan impor.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4. GOLDEN YELLOW STATS BANNER */}
          <div className="mt-8 sm:mt-10 bg-[#FAB836] rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 md:p-10 shadow-sm text-[#18181B]">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-4 divide-y sm:divide-y-0 lg:divide-x divide-[#18181B]/15">
              <div className="text-center pt-2 sm:pt-0">
                <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#18181B] leading-none mb-1.5">
                  25+
                </div>
                <div className="text-sm sm:text-base font-semibold text-[#18181B]/85">
                  Years
                </div>
              </div>

              <div className="text-center pt-2 sm:pt-0">
                <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#18181B] leading-none mb-1.5">
                  180+
                </div>
                <div className="text-sm sm:text-base font-semibold text-[#18181B]/85">
                  Stores
                </div>
              </div>

              <div className="text-center pt-2 sm:pt-0">
                <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#18181B] leading-none mb-1.5">
                  100k+
                </div>
                <div className="text-sm sm:text-base font-semibold text-[#18181B]/85">
                  Customers
                </div>
              </div>

              <div className="text-center pt-4 sm:pt-0">
                <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#18181B] leading-none mb-1.5">
                  35+
                </div>
                <div className="text-sm sm:text-base font-semibold text-[#18181B]/85">
                  Awards
                </div>
              </div>

              <div className="text-center pt-4 sm:pt-0 col-span-2 sm:col-span-1">
                <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#18181B] leading-none mb-1.5">
                  98%
                </div>
                <div className="text-sm sm:text-base font-semibold text-[#18181B]/85">
                  Satisfied
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. OUR PRODUCT QUALITY & CRAFTSMANSHIP */}
        <section className="mt-20 sm:mt-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[440px] sm:min-h-[500px] lg:min-h-[560px] rounded-[28px] sm:rounded-[32px] overflow-hidden bg-[#27272A] shadow-xs group">
                <Image
                  src="/images/artisan-carpenter-quality.webp"
                  alt="Pengrajin kayu Ruma Furniture memegang meteran kayu di bengkel kerja"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center group-hover:scale-102 transition-transform duration-700 ease-out"
                />

                <div className="absolute inset-3.5 sm:inset-4 rounded-[20px] sm:rounded-[24px] border border-white/70 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none" />

                <div className="absolute bottom-6 left-6 right-6 text-white pointer-events-none">
                  <span className="bg-[#1E3A2B]/90 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-1.5 inline-block">
                    100% Pengrajin Lokal
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-white/95 leading-relaxed drop-shadow-xs">
                    Ketelitian tangan artisan lokal di setiap sambungan kayu
                    solid tanpa komponen impor.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex">
              <div className="relative w-full bg-[#FAFAFA] rounded-[28px] sm:rounded-[32px] p-7 sm:p-10 lg:p-12 border border-gray-100/90 shadow-2xs flex flex-col justify-between overflow-hidden">
                <svg
                  className="absolute top-4 right-6 w-32 h-24 text-[#D4D4D8] pointer-events-none select-none"
                  viewBox="0 0 120 80"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="25" cy="12" r="2.5" opacity="0.35" />
                  <circle cx="42" cy="10" r="3.2" opacity="0.5" />
                  <circle cx="60" cy="14" r="2.4" opacity="0.4" />
                  <circle cx="78" cy="11" r="3.5" opacity="0.65" />
                  <circle cx="95" cy="15" r="2.6" opacity="0.35" />
                  <circle cx="110" cy="10" r="3.2" opacity="0.55" />
                  <circle cx="34" cy="28" r="3" opacity="0.6" />
                  <circle cx="52" cy="30" r="3.5" opacity="0.45" />
                  <circle cx="70" cy="26" r="2.6" opacity="0.65" />
                  <circle cx="88" cy="32" r="3.2" opacity="0.75" />
                  <circle cx="105" cy="27" r="2.4" opacity="0.4" />
                </svg>

                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2.5 mb-3.5">
                    <span className="w-5 h-0.5 bg-[#FAB836] rounded-full" />
                    <span className="text-xs sm:text-sm font-semibold text-[#52525B] tracking-wide">
                      Our Product Quality
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-extrabold text-[#18181B] tracking-tight leading-[1.18]">
                    Setting the{' '}
                    <span className="text-[#1E3A2B]">Standard for</span>
                    <br />
                    <span className="text-[#1E3A2B]">Quality Furniture</span>
                  </h2>

                  <p className="mt-4 sm:mt-5 text-xs sm:text-sm md:text-base text-[#52525B] leading-relaxed max-w-2xl font-normal">
                    Website furniture rumah ini dibuat dengan tangan terampil
                    pengrajin lokal tanpa bahan import namun mampu bersaing yang
                    berkualitas tinggi. Kami mendedikasikan setiap detail untuk
                    menghadirkan kenyamanan sejati, memadukan kekayaan kayu solid
                    Nusantara pilihan dengan rekayasa hemat ruang presisi anak
                    bangsa.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mt-8 sm:mt-10">
                    <div className="flex flex-col">
                      <div className="relative w-12 h-12 mb-4 shrink-0">
                        <div className="absolute right-0 bottom-0 w-8 h-8 rounded-full bg-[#FAB836] opacity-95" />
                        <svg
                          viewBox="0 0 36 36"
                          className="relative z-10 w-11 h-11 text-[#1E3A2B]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <ellipse cx="18" cy="18" rx="14" ry="14" />
                          <path d="M18 7 C 23.5 7, 28 11.5, 28 18 C 28 23.5, 23.5 28, 18 28 C 12.5 28, 8 23.5, 8 18 C 8 12.5, 12.5 7, 18 7" />
                          <path d="M18 11.5 C 21.5 11.5, 24 14, 24 18 C 24 21.5, 21.5 24, 18 24 C 14.5 24, 12 21.5, 12 18 C 12 14.5, 14.5 11.5, 18 11.5" />
                          <circle cx="18" cy="18" r="2.5" fill="#1E3A2B" />
                        </svg>
                      </div>

                      <h3 className="font-extrabold text-base sm:text-lg text-[#18181B] mb-1.5">
                        Best Quality Wood
                      </h3>
                      <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                        Mengutamakan kayu solid Mahoni &amp; Jati oven Nusantara
                        bersertifikasi SVLK tanpa bahan impor, tahan susut, dan
                        kokoh menahan beban berat.
                      </p>
                    </div>

                    <div className="flex flex-col">
                      <div className="relative w-12 h-12 mb-4 shrink-0">
                        <div className="absolute right-0 bottom-0 w-8 h-8 rounded-full bg-[#FAB836] opacity-95" />
                        <svg
                          viewBox="0 0 36 36"
                          className="relative z-10 w-11 h-11 text-[#1E3A2B]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M9 16 C 9 9.5, 13.5 7, 18 7 C 22.5 7, 27 9.5, 27 16 C 27 20, 24.5 22, 22 22 L 14 22 C 11.5 22, 9 20, 9 16 Z" />
                          <path d="M11 22 L 8 29" />
                          <path d="M25 22 L 28 29" />
                          <path d="M15 22 L 14 29" />
                          <path d="M21 22 L 22 29" />
                          <path d="M11 18 C 14.5 20.5, 21.5 20.5, 25 18" />
                        </svg>
                      </div>

                      <h3 className="font-extrabold text-base sm:text-lg text-[#18181B] mb-1.5">
                        Comfort-Driven Design
                      </h3>
                      <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                        Desain ergonomis multifungsi ramah hunian kompak dan
                        rumah urban Indonesia, memaksimalkan efisiensi ruang
                        tanpa mengorbankan kenyamanan.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-8 pt-6 border-t border-gray-200/80 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#27272A]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#1E3A2B]" />
                    <span>Nol Bahan Impor</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FAB836]" />
                    <span>Garansi Struktur 5 Tahun</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#1E3A2B]" />
                    <span>Uji Beban 200kg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. OUR TEAM SECTION */}
        <section id="our-team" className="mt-20 sm:mt-28">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="w-5 h-0.5 bg-[#FAB836] rounded-full" />
                <span className="text-xs sm:text-sm font-semibold text-[#52525B] tracking-wide">
                  Our Team
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-[42px] font-extrabold text-[#18181B] tracking-tight leading-tight">
                Meet <span className="text-[#1E3A2B]">Our Team</span>
              </h2>
            </div>

            <div className="w-full max-w-[340px] sm:max-w-[370px] mx-auto">
              <div className="relative aspect-[4/4.8] rounded-[28px] sm:rounded-[32px] overflow-hidden bg-[#EDEDED] shadow-xs group">
                <Image
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85"
                  alt="Muhammad Arriza Risky - CEO, Furniture"
                  fill
                  sizes="370px"
                  className="object-cover object-top group-hover:scale-102 transition-transform duration-500 ease-out"
                />
              </div>

              <div className="text-center mt-4">
                <h3 className="text-xl sm:text-2xl font-bold text-[#18181B] tracking-tight">
                  Muhammad Arriza Risky
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#71717A] mt-1">
                  [ Founder &amp; CEO, Ruma Furniture ]
                </p>
              </div>

              <div className="mt-8 bg-[#FAFAFA] rounded-[24px] p-6 border border-gray-100/90 text-center shadow-2xs">
                <p className="text-xs sm:text-sm text-[#52525B] italic leading-relaxed">
                  &ldquo;Kami percaya bahwa rumah yang nyaman dan lapang tidak
                  harus ditebus dengan furnitur impor yang mahal. Dari tangan
                  para pengrajin lokal berbakat Nusantara, lahir karya
                  berkualitas tinggi yang menjawab kebutuhan ruang nyata hunian
                  modern Indonesia.&rdquo;
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 pt-3 border-t border-gray-200/60">
                  <span className="text-[11px] font-bold bg-white text-[#27272A] px-2.5 py-1 rounded-full border border-gray-200 shadow-2xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#1E3A2B]" /> 100%
                    Karya Lokal
                  </span>
                  <span className="text-[11px] font-bold bg-white text-[#27272A] px-2.5 py-1 rounded-full border border-gray-200 shadow-2xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#1E3A2B]" /> Tanpa
                    Bahan Impor
                  </span>
                  <span className="text-[11px] font-bold bg-white text-[#27272A] px-2.5 py-1 rounded-full border border-gray-200 shadow-2xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#1E3A2B]" /> Standar
                    Internasional
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. CRAFTSMANSHIP JOURNEY */}
        <section className="mt-20 sm:mt-28">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18181B] tracking-tight">
              Tahapan Pembuatan{' '}
              <span className="text-[#1E3A2B]">Berkualitas</span>
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              Transparansi proses produksi dari kayu gelondongan legal hingga
              siap mempercantik hunian Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#EAEAEA] flex flex-col">
              <span className="text-2xl font-black text-[#FAB836] mb-2">
                01
              </span>
              <h4 className="font-bold text-base text-[#18181B] mb-1.5">
                Seleksi &amp; Oven Kiln-Dry
              </h4>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Kayu Mahoni &amp; Jati lokal dikeringkan melalui sistem kiln-dry
                hingga kadar air di bawah 12% agar tahan cuaca dan anti susut.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#EAEAEA] flex flex-col">
              <span className="text-2xl font-black text-[#FAB836] mb-2">
                02
              </span>
              <h4 className="font-bold text-base text-[#18181B] mb-1.5">
                Desain Ergonomis Hemat Ruang
              </h4>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Pemotongan presisi dengan toleransi minimal agar mekanisme lipat
                dan fitur multifungsi beroperasi mulus selama puluhan tahun.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#EAEAEA] flex flex-col">
              <span className="text-2xl font-black text-[#FAB836] mb-2">
                03
              </span>
              <h4 className="font-bold text-base text-[#18181B] mb-1.5">
                Sentuhan Tangan &amp; Sambungan Pasak
              </h4>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Pengrajin menyusun konstruksi purus-pasak tradisional yang
                terbukti lebih kokoh daripada paku biasa tanpa bahan kimia
                berbahaya.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#EAEAEA] flex flex-col">
              <span className="text-2xl font-black text-[#FAB836] mb-2">
                04
              </span>
              <h4 className="font-bold text-base text-[#18181B] mb-1.5">
                Finishing Ramah Lingkungan &amp; QC
              </h4>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Pelapisan cat water-based non-toxic beraroma netral, dilanjutkan
                uji beban ganda sebelum dikemas dengan kardus daur ulang.
              </p>
            </div>
          </div>
        </section>

        {/* 8. SERVICE PERKS BAR */}
        <section className="mt-20 sm:mt-28 pt-10 pb-6 border-t border-[#EAEAEA]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-16 py-4">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-12 h-12 sm:w-13 sm:h-13 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 48 48"
                  className="w-full h-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="33" cy="30" r="11.5" fill="#FAB836" />
                  <g
                    stroke="#1E3A2B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M24 8L39 15.5V31.5L24 39L9 31.5V15.5L24 8Z" />
                    <path d="M24 23L9 15.5" />
                    <path d="M24 23L39 15.5" />
                    <path d="M24 23V39" />
                    <path d="M16.5 11.75L31.5 19.25" />
                    <path d="M24 23V27.5" />
                  </g>
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-base sm:text-lg text-[#18181B] leading-snug">
                  Free Shipping
                </h4>
                <p className="text-xs sm:text-sm text-[#52525B] mt-0.5 leading-normal">
                  Bebas ongkir Jabodetabek &amp; packing kayu aman
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-12 h-12 sm:w-13 sm:h-13 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 48 48"
                  className="w-full h-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="17" cy="31" r="11.5" fill="#FAB836" />
                  <g
                    stroke="#1E3A2B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="8.5" y="13" width="31" height="24" rx="6.5" />
                    <path d="M13.5 19.5H19" />
                    <path d="M39.5 21H33C31.6 21 30.5 22.1 30.5 23.5C30.5 24.9 31.6 26 33 26H39.5" />
                    <circle
                      cx="34"
                      cy="23.5"
                      r="1.3"
                      stroke="#1E3A2B"
                      strokeWidth="2"
                    />
                  </g>
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-base sm:text-lg text-[#18181B] leading-snug">
                  Flexible Payment
                </h4>
                <p className="text-xs sm:text-sm text-[#52525B] mt-0.5 leading-normal">
                  VA, QRIS, E-Wallet &amp; cicilan 0% aman
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-12 h-12 sm:w-13 sm:h-13 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 48 48"
                  className="w-full h-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="27" cy="27" r="11.5" fill="#FAB836" />
                  <g
                    stroke="#1E3A2B"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 25V19C12 12.4 17.4 7 24 7C30.6 7 36 12.4 36 19V25" />
                    <path d="M12 24V32C12 35.8 14.8 38.5 18 38.5C21 38.5 23 36 23 32.5V29C23 26.5 21 25 18 25C15.5 25 13.5 27 13.5 29.5" />
                    <path d="M36 24V32C36 35.8 33.2 38.5 30 38.5C27 38.5 25 36 25 32.5V29C25 26.5 27 25 30 25C32.5 25 34.5 27 34.5 29.5" />
                  </g>
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-base sm:text-lg text-[#18181B] leading-snug">
                  24×7 Support
                </h4>
                <p className="text-xs sm:text-sm text-[#52525B] mt-0.5 leading-normal">
                  Konsultasi dimensi &amp; garansi purna jual responsif
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9. CALL TO ACTION */}
        <section className="mt-14 mb-8 bg-gradient-to-br from-[#1E3A2B] to-[#14271D] rounded-[32px] p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-lg">
          <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-[#FAB836]/10 blur-2xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="text-[#FAB836] font-bold text-xs uppercase tracking-widest mb-2 inline-block">
              Ruma Smart Living
            </span>
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
              Siap Menghadirkan Furnitur Berkualitas di Rumah Anda?
            </h3>
            <p className="text-white/80 text-sm sm:text-base mb-8">
              Jelajahi beragam katalog furnitur hemat ruang buatan tangan
              pengrajin lokal Indonesia bergaransi 5 tahun.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/catalog"
                className="w-full sm:w-auto px-8 py-3.5 bg-[#FAB836] text-[#18181B] font-bold text-sm rounded-full hover:bg-[#FDBA2D] transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <span>Lihat Katalog Furnitur</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog"
                className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-full transition-colors border border-white/20 text-center"
              >
                <span>Baca Artikel &amp; Desain Blog</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
