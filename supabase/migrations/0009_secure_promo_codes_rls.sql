-- 9. SECURE PROMO CODES RLS (PREVENT PUBLIC / AUTHENTICATED LIST ENUMERATION)
-- Hapus policy SELECT terbuka untuk seluruh pengguna terautentikasi pada public.promo_codes.
-- Hanya admin (public.is_admin() melalui policy promo_codes_admin_all) dan service_role
-- yang dapat membaca daftar tabel public.promo_codes.
-- Pengecekan kode promo pelanggan dilakukan satu per satu di server berdasarkan input persis
-- melalui POST /api/promo/validate dan diverifikasi ulang di POST /api/checkout.

DROP POLICY IF EXISTS "promo_codes_authenticated_select_active" ON public.promo_codes;
