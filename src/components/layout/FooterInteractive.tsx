'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from '@/components/ui/RumaIcons';

export type FooterModalType =
  | 'about'
  | 'contact'
  | 'career'
  | 'privacy'
  | 'terms'
  | 'return'
  | 'demo';

interface FooterModalTriggerProps {
  modalType: FooterModalType;
  label: string;
}

export function FooterModalTrigger({
  modalType,
  label,
}: FooterModalTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="hover:text-white transition-colors cursor-pointer text-left"
      >
        {label}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#F3F4F6] relative max-h-[90vh] overflow-y-auto text-[#1A241E]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#1A241E] flex items-center justify-center transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            {modalType === 'about' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-[#1A241E] leading-none select-none">
                    Ruma<span className="text-[#DB9558]">.</span>
                  </span>
                  <div className="border-l border-[#E5E7EB] pl-3">
                    <h3 className="text-base font-bold text-[#1A241E]">
                      Tentang Ruma.
                    </h3>
                    <p className="text-xs text-[#6B7280]">
                      Desain Cerdas untuk Ruang Kompak Urban
                    </p>
                  </div>
                </div>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Didirikan dengan filosofi bahwa hunian berukuran terbatas
                  bukanlah hambatan untuk hidup nyaman dan berkelas. Kami
                  merancang furnitur multifungsi seperti Meja Lipat Dinding
                  NookDesk 3-in-1, Senja Sofa Bed, dan sistem partisi modular
                  yang menghemat ruang hingga 60%.
                </p>
                <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] text-xs text-[#1A241E] space-y-1.5 font-bold">
                  <p>✔ Material Plywood E0 Ramah Lingkungan</p>
                  <p>✔ Engsel Hidrolik Gas-Spring Jerman Teruji 50.000 Siklus</p>
                  <p>✔ Desain Ergonomis Spesialis Kos &amp; Studio Apartemen</p>
                </div>
              </div>
            )}

            {modalType === 'contact' && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-[#1A241E]">
                  Hubungi Layanan Pelanggan
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280]">
                  Tim Customer Care Ruma siap mendampingi kebutuhan konsultasi
                  tata ruang dan layanan pesanan Anda.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="p-4 rounded-2xl bg-[#FCFBF8] flex items-start gap-3 border border-[#F3F4F6]">
                    <PhoneIcon className="w-5 h-5 text-[#DB9558] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-[#1A241E]">
                        Telepon / Call Center
                      </div>
                      <div className="text-sm font-black text-[#1A241E]">
                        +62 812-8800-RUMA / +62 21-5098-7654
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        Setiap Hari, 08:00 - 21:00 WIB
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FCFBF8] flex items-start gap-3 border border-[#F3F4F6]">
                    <MailIcon className="w-5 h-5 text-[#DB9558] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-[#1A241E]">
                        Email Dukungan Resmi
                      </div>
                      <div className="text-sm font-black text-[#1A241E]">
                        halo@ruma.id
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        Balasan rata-rata dalam 15 menit
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FCFBF8] flex items-start gap-3 border border-[#F3F4F6]">
                    <MapPinIcon className="w-5 h-5 text-[#DB9558] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-[#1A241E]">
                        Alamat Showroom &amp; Kantor
                      </div>
                      <div className="text-sm font-bold text-[#1A241E]">
                        Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan
                        12190
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        Buka Senin - Minggu, 10:00 - 20:00 WIB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {modalType === 'career' && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-[#1A241E]">
                  Karir di Furniture by Ruma
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280]">
                  Mari berkontribusi membangun masa depan compact living di Asia
                  Tenggara bersama tim profesional kami.
                </p>
                <div className="space-y-2.5 pt-1">
                  <div className="p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#DB9558] transition-colors">
                    <div className="text-sm font-black text-[#1A241E]">
                      Industrial / Furniture Designer
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      Full-Time &bull; Jakarta Showroom &bull; Pengalaman 2+
                      Tahun
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#DB9558] transition-colors">
                    <div className="text-sm font-black text-[#1A241E]">
                      Interior Space Stylist
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      Full-Time &bull; Hybrid &bull; Ahli Penataan Studio &amp;
                      Kos
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#DB9558] transition-colors">
                    <div className="text-sm font-black text-[#1A241E]">
                      Logistics &amp; Installation Supervisor
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      Full-Time &bull; Jabodetabek Hub
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#6B7280] pt-1">
                  Kirim portofolio dan resume Anda ke{' '}
                  <span className="font-bold text-[#DB9558]">
                    career@ruma.id
                  </span>
                </p>
              </div>
            )}

            {modalType === 'privacy' && (
              <div className="space-y-3.5">
                <h3 className="text-xl font-black text-[#1A241E]">
                  Kebijakan Privasi (Privacy Policy)
                </h3>
                <div className="text-xs sm:text-sm text-[#4B5563] space-y-2.5 leading-relaxed">
                  <p>
                    Kami berkomitmen penuh untuk melindungi informasi pribadi
                    Anda. Setiap data transaksi, alamat pengiriman kargo, dan
                    nomor kontak Anda dijaga kerahasiaannya dengan standar
                    keamanan tinggi.
                  </p>
                  <p>
                    Data yang kami kumpulkan semata-mata digunakan untuk
                    pemrosesan pesanan, pengiriman kargo spesialis furnitur,
                    penjadwalan instalasi, dan pembaruan buletin promo yang
                    telah Anda setujui.
                  </p>
                  <p>
                    Kami tidak akan pernah menjual atau memindahtangankan data
                    pribadi Anda kepada pihak ketiga mana pun.
                  </p>
                </div>
              </div>
            )}

            {modalType === 'terms' && (
              <div className="space-y-3.5">
                <h3 className="text-xl font-black text-[#1A241E]">
                  Syarat &amp; Ketentuan Pengguna
                </h3>
                <div className="text-xs sm:text-sm text-[#4B5563] space-y-2.5 leading-relaxed">
                  <p>
                    1. <strong>Pemesanan &amp; Pembayaran:</strong> Semua
                    transaksi yang telah dibayar melalui Virtual Account, QRIS,
                    atau Kartu Kredit akan diterbitkan konfirmasi resmi dan
                    nomor resi kargo.
                  </p>
                  <p>
                    2. <strong>Pengiriman Kargo:</strong> Pengiriman dilakukan
                    menggunakan mitra logistik khusus furnitur berpelindung
                    pallet kayu untuk menjamin produk tiba dalam kondisi
                    sempurna.
                  </p>
                  <p>
                    3. <strong>Jasa Instalasi:</strong> Opsi perakitan langsung
                    di lokasi dilakukan oleh tim teknisi bersertifikasi pada
                    tanggal yang telah disepakati bersama.
                  </p>
                </div>
              </div>
            )}

            {modalType === 'return' && (
              <div className="space-y-3.5">
                <h3 className="text-xl font-black text-[#1A241E]">
                  Kebijakan Garansi &amp; Retur 14 Hari
                </h3>
                <div className="text-xs sm:text-sm text-[#4B5563] space-y-2.5 leading-relaxed">
                  <p>
                    Kami memberikan Garansi Bebas Khawatir 14 Hari kalender
                    sejak produk Anda terima.
                  </p>
                  <p>
                    Jika produk mengalami cacat produksi, kerusakan saat
                    perjalanan, atau ukurannya tidak muat di ruangan Anda, Anda
                    berhak mengajukan penukaran unit baru atau pengembalian dana
                    100% dengan menyertakan video unboxing.
                  </p>
                  <p>
                    Seluruh engsel hidrolik, roda modular, dan rel laci
                    dilindungi oleh Garansi Mekanisme selama 1 tahun penuh
                    dengan penggantian komponen gratis.
                  </p>
                </div>
              </div>
            )}

            {modalType === 'demo' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-[#1A241E]">
                    Panduan Uji &amp; Simulasi Pembayaran (Sandbox)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                    Gunakan akun dan data simulasi berikut untuk menguji alur
                    belanja hingga pengelolaan pengiriman secara menyeluruh.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FCF9EA] border border-[#FDE68A] space-y-2 text-xs">
                  <div className="font-bold text-[#1A241E]">
                    1. Kredensial Akun Demo
                  </div>
                  <div className="space-y-1 text-[#4B5563]">
                    <div>
                      <strong className="text-[#1A241E]">Pembeli:</strong>{' '}
                      <span className="font-mono text-[#1A241E]">
                        customer@ruma.test
                      </span>
                    </div>
                    <div>
                      <strong className="text-[#1A241E]">Pengelola Toko:</strong>{' '}
                      <span className="font-mono text-[#1A241E]">
                        admin@ruma.test
                      </span>{' '}
                      (akses menu <span className="font-mono">/admin</span>)
                    </div>
                    <div>
                      <strong className="text-[#1A241E]">Kata Sandi:</strong>{' '}
                      <span className="font-mono font-semibold text-[#1A241E]">
                        RumaDemo#2026
                      </span>
                    </div>
                  </div>
                  <div className="pt-1 flex flex-wrap gap-2">
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-1.5 rounded-full bg-[#1A241E] text-white font-semibold hover:bg-[#1A241E]/90 transition-colors"
                    >
                      Buka Halaman Masuk
                    </Link>
                    <Link
                      href="/track"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB] text-[#1A241E] font-semibold hover:border-[#1A241E] transition-colors"
                    >
                      Lacak Pesanan
                    </Link>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-1.5 text-xs text-[#4B5563]">
                  <div className="font-bold text-[#1A241E]">
                    2. Kode Promo Uji Pengguna Baru
                  </div>
                  <p className="leading-relaxed">
                    Masukkan kode{' '}
                    <span className="font-mono font-bold text-[#047857] bg-[#ECFDF5] px-1.5 py-0.5 rounded-md">
                      RUMA25
                    </span>{' '}
                    di halaman Keranjang atau Checkout untuk potongan 25% pada
                    pesanan pertama akun baru.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#ECFDF5]/70 border border-[#D1FAE5] space-y-2 text-xs text-[#4B5563]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1A241E]">
                      3. Simulasi Pembayaran &amp; Cicilan 0%
                    </span>
                    <a
                      href="https://simulator.sandbox.midtrans.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#1A241E] underline hover:text-[#DB9558] shrink-0"
                    >
                      <span>Payment Simulator</span>
                      <ExternalLinkIcon className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="leading-relaxed">
                    Untuk metode Virtual Account &amp; QRIS, selesaikan simulasi
                    pelunasan melalui{' '}
                    <a
                      href="https://simulator.sandbox.midtrans.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#1A241E] underline hover:text-[#DB9558]"
                    >
                      simulator.sandbox.midtrans.com
                    </a>
                    .
                  </p>
                  <div className="bg-white/90 p-2.5 rounded-xl border border-[#E5E7EB] font-mono text-[11px] text-[#1A241E] space-y-0.5">
                    <div>
                      <span className="text-[#9CA3AF]">Kartu Uji:</span> 4811
                      1111 1111 1114
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Exp / CVV / OTP:</span>{' '}
                      12/30 · 123 · 112233
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong className="text-[#1A241E]">Uji Cicilan 0%:</strong>{' '}
                    Pilih metode Kartu Kredit di pop-up pembayaran dan pilih
                    tenor <strong>3, 6, atau 12 bulan</strong> (min. transaksi
                    Rp 500.000).
                  </p>
                </div>
              </div>
            )}

            <div className="pt-4 mt-4 border-t border-[#F3F4F6] flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[#1A241E] text-white text-xs font-bold hover:bg-[#1A241E]/90 transition-colors cursor-pointer shadow-xs"
              >
                Tutup Informasi
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function FooterLocaleSelectors() {
  const [selectedLanguage, setSelectedLanguage] = useState<
    'Bahasa Indonesia' | 'English'
  >('Bahasa Indonesia');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<'IDR' | 'USD'>(
    'IDR'
  );
  const [isCurrencyMenuOpen, setIsCurrencyMenuOpen] = useState(false);

  return (
    <div className="flex items-center gap-4 relative">
      {/* Language Dropdown */}
      <div className="relative">
        <button
          type="button"
          id="footer-language-btn"
          onClick={() => {
            setIsLangMenuOpen((prev) => !prev);
            setIsCurrencyMenuOpen(false);
          }}
          className="flex items-center gap-1.5 hover:text-white font-bold transition-colors cursor-pointer py-1"
        >
          <span>{selectedLanguage}</span>
          <ChevronDownIcon className="w-3.5 h-3.5" />
        </button>

        {isLangMenuOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-44 bg-white rounded-2xl shadow-xl border border-[#F3F4F6] py-1.5 z-50 text-xs text-[#1A241E]">
            {(['Bahasa Indonesia', 'English'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setSelectedLanguage(lang);
                  setIsLangMenuOpen(false);
                }}
                className={`w-[calc(100%-8px)] text-left px-4 py-2.5 hover:bg-[#FCFBF8] flex items-center justify-between cursor-pointer rounded-xl mx-1 ${
                  selectedLanguage === lang
                    ? 'font-black text-[#1A241E] bg-[#FCF9EA]'
                    : ''
                }`}
              >
                <span>{lang}</span>
                {selectedLanguage === lang && (
                  <CheckIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <span className="text-[#4B5563] font-light select-none">|</span>

      {/* Currency Dropdown */}
      <div className="relative">
        <button
          type="button"
          id="footer-currency-btn"
          onClick={() => {
            setIsCurrencyMenuOpen((prev) => !prev);
            setIsLangMenuOpen(false);
          }}
          className="flex items-center gap-1.5 hover:text-white font-bold transition-colors cursor-pointer py-1"
        >
          <span>{selectedCurrency}</span>
          <ChevronDownIcon className="w-3.5 h-3.5" />
        </button>

        {isCurrencyMenuOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-40 bg-white rounded-2xl shadow-xl border border-[#F3F4F6] py-1.5 z-50 text-xs text-[#1A241E]">
            {[
              { code: 'IDR' as const, label: 'IDR (Rp)' },
              { code: 'USD' as const, label: 'USD ($)' },
            ].map((curr) => (
              <button
                key={curr.code}
                type="button"
                onClick={() => {
                  setSelectedCurrency(curr.code);
                  setIsCurrencyMenuOpen(false);
                }}
                className={`w-[calc(100%-8px)] text-left px-4 py-2.5 hover:bg-[#FCFBF8] flex items-center justify-between cursor-pointer rounded-xl mx-1 ${
                  selectedCurrency === curr.code
                    ? 'font-black text-[#1A241E] bg-[#FCF9EA]'
                    : ''
                }`}
              >
                <span>{curr.label}</span>
                {selectedCurrency === curr.code && (
                  <CheckIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
