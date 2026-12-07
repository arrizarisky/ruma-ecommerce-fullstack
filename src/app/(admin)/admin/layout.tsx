import type { ReactNode } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, PackageCheck, User } from 'lucide-react';
import { AdminNavLinks } from '@/components/admin/AdminNavLinks';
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
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#1A241E]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#F3F4F6] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/shipments"
              className="flex items-center gap-2.5 group"
            >
              <span className="font-brand font-black text-2xl tracking-tight text-[#1A241E]">
                Ruma<span className="text-[#DB9558]">.</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1A241E] text-white">
                Admin Panel
              </span>
            </Link>

            <AdminNavLinks />
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FCFBF8] border border-[#E5E7EB] text-xs">
              <PackageCheck className="w-3.5 h-3.5 text-[#97A87A]" />
              <span className="font-semibold text-[#1A241E]">{adminName}</span>
            </div>

            <Link
              href="/account"
              className="px-3 py-1.5 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] hover:text-[#1A241E] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Akun</span>
            </Link>

            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#DB9558]" />
              <span>Ke Toko</span>
            </Link>
          </div>
        </div>
        <AdminNavLinks mobile />
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        {children}
      </main>
    </div>
  );
}
