import type { Metadata, Viewport } from 'next';
import { Albert_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import { getSiteUrl } from '@/lib/site-url';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const albertSans = Albert_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-albert-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: 'Ruma. — Furnitur Multifungsi untuk Hunian Kompak',
  description:
    'Platform e-commerce furnitur multifungsi hemat ruang dengan Smart Dimension Filter, kustomisasi material, kalkulator ongkir kargo, jasa perakitan, dan AR preview.',
  openGraph: {
    title: 'Ruma. — Furnitur Multifungsi untuk Hunian Kompak',
    description:
      'Solusi cerdas furnitur multifungsi untuk kos, apartemen studio, dan hunian urban modern.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${albertSans.variable}`}
    >
      <body className="bg-[#FAFAF7] text-[#1A241E] font-sans antialiased selection:bg-[#DB9558]/20 selection:text-[#1A241E]">
        {children}
      </body>
    </html>
  );
}
