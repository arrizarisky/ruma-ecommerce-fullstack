import Image from 'next/image';
import Link from 'next/link';
import {
  CreditCardIcon,
  ShieldWarrantyIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';

export function CategoryBentoSection() {
  return (
    <section className="w-full">
      {/* Top Features Bar */}
      <div className="w-full bg-white border-b border-[#F3F4F6]">
        <div className="py-5 sm:py-8 md:pt-16 md:pb-12 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-3 gap-2 md:gap-6">
            <div className="flex flex-col md:flex-row items-center text-center md:text-left gap-1.5 md:gap-4.5 p-2.5 md:p-5 rounded-xl md:rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] hover:border-[#E5E7EB] transition-all group">
              <div className="w-7 h-7 md:w-13 md:h-13 rounded-lg md:rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] shadow-xs flex items-center justify-center text-[#DB9558] shrink-0 transition-transform group-hover:scale-105">
                <TruckDeliveryIcon className="w-3.5 h-3.5 md:w-6 md:h-6 text-[#DB9558]" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-[11px] leading-tight sm:text-xs md:text-lg font-black text-[#1A241E] tracking-tight">
                  Gratis Ongkir &amp; Packing Kayu
                </h4>
                <p className="hidden sm:block text-[10px] line-clamp-2 md:line-clamp-none md:text-sm text-[#6B7280] font-normal">
                  Bebas ongkir Jabodetabek &amp; proteksi kargo luar kota
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center text-center md:text-left gap-1.5 md:gap-4.5 p-2.5 md:p-5 rounded-xl md:rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] hover:border-[#E5E7EB] transition-all group">
              <div className="w-7 h-7 md:w-13 md:h-13 rounded-lg md:rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] shadow-xs flex items-center justify-center text-[#97A87A] shrink-0 transition-transform group-hover:scale-105">
                <CreditCardIcon className="w-3.5 h-3.5 md:w-6 md:h-6 text-[#97A87A]" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-[11px] leading-tight sm:text-xs md:text-lg font-black text-[#1A241E] tracking-tight">
                  Cicilan 0% &amp; Bayar Fleksibel
                </h4>
                <p className="hidden sm:block text-[10px] line-clamp-2 md:line-clamp-none md:text-sm text-[#6B7280] font-normal">
                  Tersedia QRIS, PayLater, &amp; kartu kredit hingga 12 bln
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center text-center md:text-left gap-1.5 md:gap-4.5 p-2.5 md:p-5 rounded-xl md:rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] hover:border-[#E5E7EB] transition-all group">
              <div className="w-7 h-7 md:w-13 md:h-13 rounded-lg md:rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] shadow-xs flex items-center justify-center text-[#DB9558] shrink-0 transition-transform group-hover:scale-105">
                <ShieldWarrantyIcon className="w-3.5 h-3.5 md:w-6 md:h-6 text-[#DB9558]" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-[11px] leading-tight sm:text-xs md:text-lg font-black text-[#1A241E] tracking-tight">
                  Garansi 2 Tahun &amp; Bantuan Denah
                </h4>
                <p className="hidden sm:block text-[10px] line-clamp-2 md:line-clamp-none md:text-sm text-[#6B7280] font-normal">
                  Garansi hidrolik &amp; konsultasi tata ruang gratis
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="w-full bg-[#FAFAF7] border-b border-[#F3F4F6]">
        <div className="py-7 sm:py-12 md:pt-12 md:pb-16 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto">
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-1 lg:grid-cols-12 md:gap-6 items-stretch no-scrollbar">
            {/* Left Card: Kursi & Bangku */}
            <Link
              href="/catalog?category=kursi"
              className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start lg:col-span-6 bg-white rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-10 border border-[#F3F4F6] relative overflow-hidden flex flex-col justify-between min-h-[215px] sm:min-h-[235px] md:min-h-[540px] group transition-all duration-300 hover:shadow-md hover:border-[#E5E7EB]"
            >
              <div className="relative z-10 max-w-[58%] md:max-w-[270px]">
                <span className="inline-flex items-center px-2.5 py-1 md:px-3.5 md:py-1.5 rounded-full bg-[#FFFBEB] text-[#DB9558] text-[10px] md:text-xs font-semibold shadow-xs border border-[#FEF3C7] mb-2 md:mb-4">
                  <span className="text-[#DB9558] font-black mr-1">
                    Seri Kompak
                  </span>{' '}
                  • 30+ Model
                </span>

                <h3 className="text-lg sm:text-xl md:text-4xl font-black text-[#1A241E] tracking-tight mb-1.5 md:mb-2">
                  Kursi &amp; Bangku
                </h3>

                <p className="hidden md:block text-sm text-[#6B7280] leading-relaxed mb-6 font-normal">
                  Dirancang presisi dengan sandaran lipat dan dimensi ramping
                  agar pas masuk kolong meja kamar kos &amp; apartemen studio.
                </p>

                <ul className="space-y-1 md:space-y-2 text-[11px] md:text-sm text-[#4B5563] font-medium">
                  {[
                    'Kursi Kerja Lipat AeroFold',
                    'Kursi Santai Komorebi',
                    'Wooden Sofa Chair',
                    'Circular Sofa Chair',
                    'Bar Stool Solid Ash',
                    'Bentwood Dining Chair',
                    'Swivel Chair Karamel',
                    'Wingback Lounge Chair',
                  ].map((item, idx) => (
                    <li
                      key={item}
                      className={`group-hover:text-[#1A241E] items-center gap-1.5 ${
                        idx >= 4 ? 'hidden md:flex' : 'flex'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DB9558]/50 group-hover:bg-[#DB9558] transition-colors shrink-0" />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="absolute right-2 bottom-2 w-[42%] md:w-[50%] max-w-[300px] h-[78%] md:h-[82%] pointer-events-none rounded-xl md:rounded-2xl bg-[#FCF9EA] border border-[#FEF3C7]">
                <Image
                  src="/images/chair-transparant.webp"
                  alt="Koleksi Kursi Ruma"
                  fill
                  sizes="(max-width: 768px) 38vw, (max-width: 1024px) 50vw, 300px"
                  className="object-contain object-bottom drop-shadow-xl group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </Link>

            {/* Right Column: Stacked on Desktop, Flat Horizontal Snap Cards on Mobile */}
            <div className="contents md:flex md:flex-col md:gap-6 md:justify-between lg:col-span-6">
              <Link
                href="/catalog?category=sofa-duduk"
                className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start md:flex-1 bg-white rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-9 border border-[#F3F4F6] relative overflow-hidden flex flex-col justify-between min-h-[215px] sm:min-h-[235px] md:min-h-[255px] group transition-all duration-300 hover:shadow-md hover:border-[#E5E7EB]"
              >
                <div className="relative z-10 max-w-[58%] md:max-w-[250px]">
                  <span className="inline-flex items-center px-2.5 py-1 md:px-3.5 md:py-1.5 rounded-full bg-[#ECFDF5] text-[#97A87A] text-[10px] md:text-xs font-semibold shadow-xs border border-[#D1FAE5] mb-2 md:mb-3">
                    <span className="text-[#97A87A] font-black mr-1">
                      Solusi 2-in-1
                    </span>{' '}
                    • Studio Friendly
                  </span>

                  <h3 className="text-lg sm:text-xl md:text-3xl font-black text-[#1A241E] tracking-tight mb-2 md:mb-4">
                    Sofa &amp; Daybed
                  </h3>

                  <ul className="space-y-1 md:space-y-2 text-[11px] md:text-sm text-[#4B5563] font-medium">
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
                        <span className="w-1.5 h-1.5 rounded-full bg-[#97A87A]/50 group-hover:bg-[#97A87A] transition-colors shrink-0" />
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="absolute right-2 md:right-5 bottom-2 md:bottom-3 w-[40%] md:w-[46%] max-w-[250px] h-[74%] md:h-[78%] rounded-xl md:rounded-2xl overflow-hidden pointer-events-none shadow-sm">
                  <Image
                    src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80"
                    alt="Koleksi Sofa Ruma"
                    fill
                    sizes="(max-width: 768px) 38vw, (max-width: 1024px) 45vw, 250px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </Link>

              <Link
                href="/catalog?category=lampu-dekorasi"
                className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start md:flex-1 bg-white rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-9 border border-[#F3F4F6] relative overflow-hidden flex flex-col justify-between min-h-[215px] sm:min-h-[235px] md:min-h-[255px] group transition-all duration-300 hover:shadow-md hover:border-[#E5E7EB]"
              >
                <div className="relative z-10 max-w-[58%] md:max-w-[250px]">
                  <span className="inline-flex items-center px-2.5 py-1 md:px-3.5 md:py-1.5 rounded-full bg-[#FFFBEB] text-[#DB9558] text-[10px] md:text-xs font-semibold shadow-xs border border-[#FEF3C7] mb-2 md:mb-3">
                    <span className="text-[#DB9558] font-black mr-1">
                      Nordic Glow
                    </span>{' '}
                    • Warm Ambient
                  </span>

                  <h3 className="text-lg sm:text-xl md:text-3xl font-black text-[#1A241E] tracking-tight mb-2 md:mb-4">
                    Lampu &amp; Suasana
                  </h3>

                  <ul className="space-y-1 md:space-y-2 text-[11px] md:text-sm text-[#4B5563] font-medium">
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
                        <span className="w-1.5 h-1.5 rounded-full bg-[#DB9558]/50 group-hover:bg-[#DB9558] transition-colors shrink-0" />
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="absolute right-2 md:right-5 bottom-2 md:bottom-3 w-[40%] md:w-[46%] max-w-[250px] h-[74%] md:h-[78%] rounded-xl md:rounded-2xl overflow-hidden pointer-events-none shadow-sm">
                  <Image
                    src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80"
                    alt="Koleksi Lampu & Dekorasi Ruma"
                    fill
                    sizes="(max-width: 768px) 38vw, (max-width: 1024px) 45vw, 250px"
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
