'use client';

import { useState } from 'react';
import { Check, ChevronDown, Mail, MapPin, Phone, X } from 'lucide-react';

export type FooterModalType =
  | 'about'
  | 'contact'
  | 'career'
  | 'privacy'
  | 'terms'
  | 'return';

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
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto text-gray-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-900 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {modalType === 'about' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-gray-900 leading-none select-none">
                    Ruma.
                  </span>
                  <div className="border-l border-gray-200 pl-3">
                    <h3 className="text-base font-bold text-gray-900">
                      Tentang Ruma.
                    </h3>
                    <p className="text-xs text-gray-500">
                      Desain Cerdas untuk Ruang Kompak Urban
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Didirikan dengan filosofi bahwa hunian berukuran terbatas
                  bukanlah hambatan untuk hidup nyaman dan berkelas. Kami
                  merancang furnitur multifungsi seperti Meja Lipat Dinding
                  NookDesk 3-in-1, Senja Sofa Bed, dan sistem partisi modular
                  yang menghemat ruang hingga 60%.
                </p>
                <div className="p-4 rounded-2xl bg-[#EBF1EC] border border-[#1E3A2B]/20 text-xs text-[#1E3A2B] space-y-1.5 font-bold">
                  <p>✔ Material Plywood E0 Ramah Lingkungan</p>
                  <p>✔ Engsel Hidrolik Gas-Spring Jerman Teruji 50.000 Siklus</p>
                  <p>✔ Desain Ergonomis Spesialis Kos &amp; Studio Apartemen</p>
                </div>
              </div>
            )}

            {modalType === 'contact' && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-gray-900">
                  Hubungi Layanan Pelanggan
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">
                  Tim Customer Care Ruma siap mendampingi kebutuhan konsultasi
                  tata ruang dan layanan pesanan Anda.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="p-4 rounded-2xl bg-gray-50 flex items-start gap-3 border border-gray-100">
                    <Phone className="w-5 h-5 text-[#1E3A2B] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-gray-900">
                        Telepon / Call Center
                      </div>
                      <div className="text-sm font-black text-[#1E3A2B]">
                        +62 812-8800-RUMA / +62 21-5098-7654
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Setiap Hari, 08:00 - 21:00 WIB
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-gray-50 flex items-start gap-3 border border-gray-100">
                    <Mail className="w-5 h-5 text-[#1E3A2B] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-gray-900">
                        Email Dukungan Resmi
                      </div>
                      <div className="text-sm font-black text-[#1E3A2B]">
                        halo@ruma.id
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Balasan rata-rata dalam 15 menit
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-gray-50 flex items-start gap-3 border border-gray-100">
                    <MapPin className="w-5 h-5 text-[#1E3A2B] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-gray-900">
                        Alamat Showroom &amp; Kantor
                      </div>
                      <div className="text-sm font-bold text-gray-900">
                        Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan
                        12190
                      </div>
                      <div className="text-xs text-gray-500">
                        Buka Senin - Minggu, 10:00 - 20:00 WIB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {modalType === 'career' && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-gray-900">
                  Karir di Furniture by Ruma
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">
                  Mari berkontribusi membangun masa depan compact living di Asia
                  Tenggara bersama tim profesional kami.
                </p>
                <div className="space-y-2.5 pt-1">
                  <div className="p-4 rounded-2xl border border-gray-200 hover:border-[#1E3A2B] transition-colors">
                    <div className="text-sm font-black text-gray-900">
                      Industrial / Furniture Designer
                    </div>
                    <div className="text-xs text-gray-500">
                      Full-Time &bull; Jakarta Showroom &bull; Pengalaman 2+
                      Tahun
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-gray-200 hover:border-[#1E3A2B] transition-colors">
                    <div className="text-sm font-black text-gray-900">
                      Interior Space Stylist
                    </div>
                    <div className="text-xs text-gray-500">
                      Full-Time &bull; Hybrid &bull; Ahli Penataan Studio &amp;
                      Kos
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-gray-200 hover:border-[#1E3A2B] transition-colors">
                    <div className="text-sm font-black text-gray-900">
                      Logistics &amp; Installation Supervisor
                    </div>
                    <div className="text-xs text-gray-500">
                      Full-Time &bull; Jabodetabek Hub
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 pt-1">
                  Kirim portofolio dan resume Anda ke{' '}
                  <span className="font-bold text-[#1E3A2B]">
                    career@ruma.id
                  </span>
                </p>
              </div>
            )}

            {modalType === 'privacy' && (
              <div className="space-y-3.5">
                <h3 className="text-xl font-black text-gray-900">
                  Kebijakan Privasi (Privacy Policy)
                </h3>
                <div className="text-xs sm:text-sm text-gray-600 space-y-2.5 leading-relaxed">
                  <p>
                    Kami berkomitmen penuh untuk melindungi informasi pribadi
                    Anda. Setiap data transaksi, alamat pengiriman kargo, dan
                    nomor telepon dilindungi dengan enkripsi AES-256-GCM dan
                    transportasi TLS 1.3.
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
                <h3 className="text-xl font-black text-gray-900">
                  Syarat &amp; Ketentuan Pengguna
                </h3>
                <div className="text-xs sm:text-sm text-gray-600 space-y-2.5 leading-relaxed">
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
                <h3 className="text-xl font-black text-gray-900">
                  Kebijakan Garansi &amp; Retur 14 Hari
                </h3>
                <div className="text-xs sm:text-sm text-gray-600 space-y-2.5 leading-relaxed">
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

            <div className="pt-4 mt-4 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[#1E3A2B] text-white text-xs font-bold hover:bg-[#152a1f] transition-colors cursor-pointer shadow-xs"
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
          className="flex items-center gap-1.5 hover:text-black font-bold transition-colors cursor-pointer py-1"
        >
          <span>{selectedLanguage}</span>
          <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>

        {isLangMenuOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-44 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 text-xs text-gray-900">
            {(['Bahasa Indonesia', 'English'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setSelectedLanguage(lang);
                  setIsLangMenuOpen(false);
                }}
                className={`w-[calc(100%-8px)] text-left px-4 py-2.5 hover:bg-gray-50 flex items-center justify-between cursor-pointer rounded-xl mx-1 ${
                  selectedLanguage === lang
                    ? 'font-black text-[#1E3A2B] bg-gray-50'
                    : ''
                }`}
              >
                <span>{lang}</span>
                {selectedLanguage === lang && (
                  <Check className="w-3.5 h-3.5 text-[#1E3A2B]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <span className="text-gray-950/40 font-light select-none">|</span>

      {/* Currency Dropdown */}
      <div className="relative">
        <button
          type="button"
          id="footer-currency-btn"
          onClick={() => {
            setIsCurrencyMenuOpen((prev) => !prev);
            setIsLangMenuOpen(false);
          }}
          className="flex items-center gap-1.5 hover:text-black font-bold transition-colors cursor-pointer py-1"
        >
          <span>{selectedCurrency}</span>
          <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>

        {isCurrencyMenuOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-40 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 text-xs text-gray-900">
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
                className={`w-[calc(100%-8px)] text-left px-4 py-2.5 hover:bg-gray-50 flex items-center justify-between cursor-pointer rounded-xl mx-1 ${
                  selectedCurrency === curr.code
                    ? 'font-black text-[#1E3A2B] bg-gray-50'
                    : ''
                }`}
              >
                <span>{curr.label}</span>
                {selectedCurrency === curr.code && (
                  <Check className="w-3.5 h-3.5 text-[#1E3A2B]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
