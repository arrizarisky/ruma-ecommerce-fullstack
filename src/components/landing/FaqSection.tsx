'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRightIcon, MinusIcon, PlusIcon } from '@/components/ui/RumaIcons';

const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'What types of furniture do you offer?',
    answer:
      'Kami mengkhususkan diri pada furnitur multifungsi pintar (compact living furniture) yang dirancang khusus untuk kamar kos, apartemen studio, dan hunian urban berukuran kompak. Koleksi utama kami mencakup Meja Lipat Dinding Hidrolik NookDesk 3-in-1, Senja Sofa Bed dengan 3 sudut sandaran ergonomis, Meja Makan Lipat Drop-Leaf, serta Ranjang Hidrolik LiftBed 840L.',
    actionLabel: 'Jelajahi Katalog Ruma',
    actionHref: '/catalog',
  },
  {
    id: 'faq-2',
    question: 'What payment methods do you accept?',
    answer:
      'Kami menerima berbagai metode pembayaran digital resmi dan aman melalui Midtrans: Transfer Bank Virtual Account (BCA, Mandiri, BNI, BRI, Permata), QRIS instan (GoPay, OVO, Dana, ShopeePay), Kartu Kredit/Debit (Visa, MasterCard, JCB) dengan proteksi 3D-Secure, serta program cicilan 0%.',
    actionLabel: null,
    actionHref: null,
  },
  {
    id: 'faq-3',
    question: 'Can I track my furniture delivery?',
    answer:
      'Ya! Setiap pesanan di Ruma dilengkapi dengan nomor resi kargo khusus dan pelacakan multi-paket. Anda dapat memantau status pengiriman melalui halaman Lacak Pesanan pada navigasi web Ruma serta memilih opsi jasa perakitan teknisi di lokasi.',
    actionLabel: 'Lacak Pesanan',
    actionHref: '/track',
  },
  {
    id: 'faq-4',
    question: 'What is your return policy?',
    answer:
      'Kami memberikan Garansi Bebas Khawatir 14 Hari kalender sejak pesanan diterima. Jika produk mengalami cacat manufaktur atau kerusakan perjalanan, tim Customer Support Ruma siap membantu pengajuan klaim garansi berbasis video unboxing secara transparan.',
    actionLabel: null,
    actionHref: null,
  },
  {
    id: 'faq-5',
    question: 'What materials are used in your furniture?',
    answer:
      'Seluruh koleksi Ruma dibuat dari material pilihan berkualitas tinggi dan ramah lingkungan: Plywood / Multipleks Grade E0 bersertifikasi emisi rendah, finishing laminasi HPL anti-gores & tahan panas, busa High Resilience Foam, serta engsel gas-spring berstandar Jerman.',
    actionLabel: null,
    actionHref: null,
  },
  {
    id: 'faq-6',
    question: 'Are there any discounts or promotions available?',
    answer:
      'Ya, kami rutin menyediakan Diskon Paket Bundling Shop by Room (hemat 10%), promo gratis ongkir Jabodetabek, serta kode promo selamat datang bagi pelanggan baru.',
    actionLabel: 'Coba di Denah 2D',
    actionHref: '/moodboard',
  },
];

export function FaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-2');

  return (
    <section
      id="faqs-section"
      className="w-full bg-[#FAFAF7] border-b border-[#F3F4F6] scroll-mt-20"
    >
      <div className="py-7 sm:py-12 md:py-24 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-10 md:mb-16">
          <div className="inline-flex items-center gap-2 mb-1.5 md:mb-3">
            <span className="w-4 md:w-6 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
            <span className="text-xs md:text-sm font-bold text-[#DB9558] tracking-wide">
              Faqs
            </span>
          </div>

          <h2 className="text-lg sm:text-2xl md:text-4xl lg:text-[44px] font-black tracking-tight leading-tight text-[#1A241E]">
            Question? <span className="text-[#1A241E]">Look here.</span>
          </h2>
        </div>

        <div className="max-w-4xl mx-auto space-y-2.5 md:space-y-4">
          {FAQ_ITEMS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className={`transition-all duration-300 rounded-2xl md:rounded-3xl overflow-hidden ${
                  isOpen
                    ? 'bg-[#1A241E] text-white border border-[#1A241E] shadow-md'
                    : 'bg-white text-[#1A241E] border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#FCFBF8] shadow-xs'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-4 py-3.5 sm:px-6 sm:py-5 md:px-8 md:py-6 flex items-center justify-between gap-3 md:gap-4 cursor-pointer select-none"
                >
                  <span
                    className={`text-xs sm:text-sm md:text-lg font-bold transition-colors ${
                      isOpen ? 'text-white' : 'text-[#1A241E]'
                    }`}
                  >
                    {faq.question}
                  </span>

                  <div
                    className={`w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? 'text-[#DB9558]' : 'text-[#1A241E]'
                    }`}
                  >
                    {isOpen ? (
                      <MinusIcon className="w-4 h-4 md:w-5 md:h-5" />
                    ) : (
                      <PlusIcon className="w-4 h-4 md:w-5 md:h-5" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 sm:px-6 sm:pb-6 md:px-8 md:pb-7 pt-0 animate-in fade-in duration-200">
                    <p className="text-[#D1D5DB] text-xs md:text-base leading-relaxed">
                      {faq.answer}
                    </p>

                    {faq.actionLabel && faq.actionHref && (
                      <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-white/15 flex items-center gap-3">
                        <Link
                          href={faq.actionHref}
                          className="px-4 py-2 md:px-5 md:py-2.5 rounded-full bg-white text-[#1A241E] hover:bg-[#FCF9EA] text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                        >
                          <span>{faq.actionLabel}</span>
                          <ArrowRightIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
