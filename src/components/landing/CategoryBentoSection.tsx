import Image from 'next/image';
import Link from 'next/link';
import { CreditCard, ShieldCheck, Truck } from 'lucide-react';

export function CategoryBentoSection() {
  return (
    <section className="w-full">
      {/* Top Features Bar */}
      <div className="w-full bg-white border-b border-[#F3F4F6]">
        <div className="pt-12 sm:pt-16 pb-8 sm:pb-12 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <div className="flex items-center gap-4.5 p-5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] hover:border-[#E5E7EB] transition-all group">
              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] shadow-xs flex items-center justify-center text-[#DB9558] shrink-0 transition-transform group-hover:scale-105">
                <Truck className="w-6 h-6 text-[#DB9558]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-base sm:text-lg font-black text-[#1A241E] tracking-tight">
                  Gratis Ongkir &amp; Packing Kayu
                </h4>
                <p className="text-xs sm:text-sm text-[#6B7280] font-normal">
                  Bebas ongkir Jabodetabek &amp; proteksi kargo luar kota
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4.5 p-5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] hover:border-[#E5E7EB] transition-all group">
              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] shadow-xs flex items-center justify-center text-[#97A87A] shrink-0 transition-transform group-hover:scale-105">
                <CreditCard className="w-6 h-6 text-[#97A87A]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-base sm:text-lg font-black text-[#1A241E] tracking-tight">
                  Cicilan 0% &amp; Bayar Fleksibel
                </h4>
                <p className="text-xs sm:text-sm text-[#6B7280] font-normal">
                  Tersedia QRIS, PayLater, &amp; kartu kredit hingga 12 bln
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4.5 p-5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] hover:border-[#E5E7EB] transition-all group">
              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] shadow-xs flex items-center justify-center text-[#DB9558] shrink-0 transition-transform group-hover:scale-105">
                <ShieldCheck className="w-6 h-6 text-[#DB9558]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-base sm:text-lg font-black text-[#1A241E] tracking-tight">
                  Garansi 2 Tahun &amp; Bantuan Denah
                </h4>
                <p className="text-xs sm:text-sm text-[#6B7280] font-normal">
                  Garansi hidrolik &amp; konsultasi tata ruang gratis
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="w-full bg-[#FAFAF7] border-b border-[#F3F4F6]">
        <div className="pt-10 sm:pt-12 pb-12 sm:pb-16 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Kursi & Bangku */}
            <Link
              href="/catalog?category=kursi"
              className="lg:col-span-6 bg-white rounded-3xl p-8 sm:p-10 border border-[#F3F4F6] relative overflow-hidden flex flex-col justify-between min-h-[480px] sm:min-h-[540px] group transition-all duration-300 hover:shadow-md hover:border-[#E5E7EB]"
            >
              <div className="relative z-10 max-w-[220px] sm:max-w-[270px]">
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FFFBEB] text-[#DB9558] text-xs font-semibold shadow-xs border border-[#FEF3C7] mb-4">
                  <span className="text-[#DB9558] font-black mr-1">
                    Seri Kompak
                  </span>{' '}
                  • 30+ Model
                </span>

                <h3 className="text-3xl sm:text-4xl font-black text-[#1A241E] tracking-tight mb-2">
                  Kursi &amp; Bangku
                </h3>

                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed mb-6 font-normal">
                  Dirancang presisi dengan sandaran lipat dan dimensi ramping
                  agar pas masuk kolong meja kamar kos &amp; apartemen studio.
                </p>

                <ul className="space-y-2 text-xs sm:text-sm text-[#4B5563] font-medium">
                  {[
                    'Kursi Kerja Lipat AeroFold',
                    'Kursi Santai Komorebi',
                    'Wooden Sofa Chair',
                    'Circular Sofa Chair',
                    'Bar Stool Solid Ash',
                    'Bentwood Dining Chair',
                    'Swivel Chair Karamel',
                    'Wingback Lounge Chair',
                  ].map((item) => (
                    <li
                      key={item}
                      className="group-hover:text-[#1A241E] flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DB9558]/50 group-hover:bg-[#DB9558] transition-colors" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="absolute right-0 sm:right-2 bottom-2 w-[54%] sm:w-[50%] max-w-[300px] h-[82%] pointer-events-none rounded-2xl bg-[#FCF9EA] border border-[#FEF3C7]">
                <Image
                  src="/images/chair-transparant.webp"
                  alt="Koleksi Kursi Ruma"
                  fill
                  sizes="(max-width: 1024px) 50vw, 300px"
                  className="object-contain object-bottom drop-shadow-xl group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </Link>

            {/* Right Column: Stacked Sofa & Lighting Cards */}
            <div className="lg:col-span-6 flex flex-col gap-6 justify-between">
              <Link
                href="/catalog?category=sofa-duduk"
                className="flex-1 bg-white rounded-3xl p-7 sm:p-9 border border-[#F3F4F6] relative overflow-hidden flex flex-col justify-between min-h-[230px] sm:min-h-[255px] group transition-all duration-300 hover:shadow-md hover:border-[#E5E7EB]"
              >
                <div className="relative z-10 max-w-[210px] sm:max-w-[250px]">
                  <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#ECFDF5] text-[#97A87A] text-xs font-semibold shadow-xs border border-[#D1FAE5] mb-3">
                    <span className="text-[#97A87A] font-black mr-1">
                      Solusi 2-in-1
                    </span>{' '}
                    • Studio Friendly
                  </span>

                  <h3 className="text-2xl sm:text-3xl font-black text-[#1A241E] tracking-tight mb-3 sm:mb-4">
                    Sofa &amp; Daybed
                  </h3>

                  <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-[#4B5563] font-medium">
                    {[
                      'Sofa Bed Senja 2-Seater',
                      'Bean Bag Beludru Ergonomis',
                      'Ranjang Hidrolik 840L',
                      'Daybed Japandi Rangka Jati',
                    ].map((item) => (
                      <li
                        key={item}
                        className="group-hover:text-[#1A241E] flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#97A87A]/50 group-hover:bg-[#97A87A] transition-colors" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="absolute right-3 sm:right-5 bottom-3 w-[44%] sm:w-[46%] max-w-[250px] h-[78%] rounded-2xl overflow-hidden pointer-events-none shadow-sm">
                  <Image
                    src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80"
                    alt="Koleksi Sofa Ruma"
                    fill
                    sizes="(max-width: 1024px) 45vw, 250px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </Link>

              <Link
                href="/catalog?category=lampu-dekorasi"
                className="flex-1 bg-white rounded-3xl p-7 sm:p-9 border border-[#F3F4F6] relative overflow-hidden flex flex-col justify-between min-h-[230px] sm:min-h-[255px] group transition-all duration-300 hover:shadow-md hover:border-[#E5E7EB]"
              >
                <div className="relative z-10 max-w-[210px] sm:max-w-[250px]">
                  <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FFFBEB] text-[#DB9558] text-xs font-semibold shadow-xs border border-[#FEF3C7] mb-3">
                    <span className="text-[#DB9558] font-black mr-1">
                      Nordic Glow
                    </span>{' '}
                    • Warm Ambient
                  </span>

                  <h3 className="text-2xl sm:text-3xl font-black text-[#1A241E] tracking-tight mb-3 sm:mb-4">
                    Lampu &amp; Suasana
                  </h3>

                  <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-[#4B5563] font-medium">
                    {[
                      'Lampu Lantai Akari Glow 2-in-1',
                      'Table Lamp Keramik Linen',
                      'Standing Floor Lamp Sudut',
                      'Meja Nakas & Pencahayaan',
                    ].map((item) => (
                      <li
                        key={item}
                        className="group-hover:text-[#1A241E] flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#DB9558]/50 group-hover:bg-[#DB9558] transition-colors" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="absolute right-3 sm:right-5 bottom-3 w-[44%] sm:w-[46%] max-w-[250px] h-[78%] rounded-2xl overflow-hidden pointer-events-none shadow-sm">
                  <Image
                    src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80"
                    alt="Koleksi Lampu & Dekorasi Ruma"
                    fill
                    sizes="(max-width: 1024px) 45vw, 250px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
