import type { ReactNode } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Box, PackageCheck, ShieldAlert, Truck, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/admin/shipments');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    redirect('/account');
  }

  const adminName =
    profile.full_name?.trim() ||
    (user.email ? user.email.split('@')[0] : 'Admin RUMA');

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#222222]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAEAEA] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/shipments"
              className="flex items-center gap-2.5 group"
            >
              <span className="font-brand font-black text-2xl tracking-tight text-[#18181B]">
                Ruma<span className="text-[#FAB836]">.</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1E3A2B] text-white">
                Admin Logistik
              </span>
            </Link>

            <nav
              aria-label="Navigasi Admin"
              className="hidden md:flex items-center gap-1.5 pl-4 border-l border-gray-200"
            >
              <Link
                href="/admin/shipments"
                className="px-3.5 py-1.5 rounded-full bg-[#1E3A2B]/10 text-[#1E3A2B] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Pengiriman &amp; Simulator</span>
              </Link>

              <span
                title="Akan diaktifkan pada Fase 4B"
                className="px-3.5 py-1.5 rounded-full text-gray-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-not-allowed"
              >
                <Box className="w-3.5 h-3.5" />
                <span>Produk (Fase 4B)</span>
              </span>

              <span
                title="Akan diaktifkan pada Fase 4B"
                className="px-3.5 py-1.5 rounded-full text-gray-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-not-allowed"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Klaim Garansi (Fase 4B)</span>
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-gray-200 text-xs">
              <PackageCheck className="w-3.5 h-3.5 text-[#7A907C]" />
              <span className="font-semibold text-gray-800">{adminName}</span>
            </div>

            <Link
              href="/account"
              className="px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Akun</span>
            </Link>

            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ke Toko</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        {children}
      </main>
    </div>
  );
}
