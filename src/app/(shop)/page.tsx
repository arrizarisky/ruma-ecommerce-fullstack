import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  let userEmail: string | null = null;
  let userRole: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userEmail = user.email ?? null;
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      userRole = profile?.role ?? 'customer';
    }
  } catch {
    // Render public placeholder gracefully
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
      <div className="max-w-2xl mx-auto rounded-3xl bg-[#F6F7F9] border border-gray-100 p-8 sm:p-12 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E3A2B]/10 text-[#1E3A2B] text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>Fase 2A Aktif — Fondasi Auth, Proxy Next.js 16 &amp; Layout Global</span>
        </div>

        <h1 className="font-brand text-3xl sm:text-5xl font-black tracking-tight text-[#18181B]">
          Ruma<span className="text-[#FAB836]">.</span>
        </h1>

        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
          Furnitur multifungsi untuk hunian kompak. Halaman Landing &amp; Katalog
          akan dimigrasi pada Fase 2B.
        </p>

        {userEmail ? (
          <div className="p-4 rounded-2xl bg-white border border-gray-200/80 text-xs sm:text-sm text-gray-700 space-y-1">
            <p className="font-semibold text-[#1E3A2B]">
              Sesi HttpOnly Cookie Aktif
            </p>
            <p>
              Masuk sebagai <strong className="text-gray-900">{userEmail}</strong>{' '}
              (<span className="font-mono">{userRole}</span>)
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-sm font-semibold transition-colors"
            >
              <span>Masuk Akun Demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-gray-200 hover:border-[#1E3A2B] text-gray-800 text-sm font-semibold transition-colors"
            >
              <span>Daftar Akun Baru</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
