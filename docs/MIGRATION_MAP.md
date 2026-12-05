# Peta Migrasi Prototipe `legacy-ui/` → Next.js App Router

Dokumen ini memetakan seluruh file hasil ekspor Google AI Studio (`arrizarisky/rumafurniture`) menuju arsitektur produksi RUMA. Agent wajib merujuk tabel ini saat mengeksekusi Fase 0 hingga Fase 4.

## 1. File Konfigurasi Root & Entrypoint Vite

| File Asal (`legacy-ui/`) | Ukuran | Tindakan | Tujuan / Keterangan |
| :--- | :--- | :--- | :--- |
| `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `metadata.json` | — | **Deprecate** | Digantikan oleh konfigurasi Next.js App Router (`next.config.ts`, `src/app/layout.tsx`). Ambil hanya daftar dependensi/ikon yang relevan. |
| `.env.example`, `.gitignore` | — | **Replace** | Ganti dengan `.env.example` baru sesuai TRD Section 2.8. |
| `src/main.tsx`, `src/vite-env.d.ts` | — | **Deprecate** | Tidak digunakan pada Next.js App Router. |
| `src/App.tsx` | 43 KB | **Deconstruct** | Hapus sistem routing state manualnya; konversi setiap view menjadi rute di `src/app/(shop)/**`. |
| `src/index.css` | 2,1 KB | **Migrate** | Salin token warna, font, dan utility ke `src/app/globals.css`. |
| `src/types.ts` | 5,0 KB | **Refactor** | Selaraskan interface TypeScript dengan skema PostgreSQL pada `src/types/database.ts`. |

## 2. Aset Statis (`public/` & `src/assets/`)

| File Asal (`legacy-ui/`) | Ukuran | Tindakan | Tujuan & Target Optimasi |
| :--- | :--- | :--- | :--- |
| `public/chair-transparant.png` | **6,7 MB** | **Optimize Wajib** | Konversi ke `public/images/chair-transparant.webp` (< 300 KB), render via `next/image`. |
| `public/banner-wood-chair.png` | 711 KB | **Optimize** | Konversi ke `public/images/banner-wood-chair.webp` (< 250 KB). |
| `public/banner-gaming-chair.png` | 565 KB | **Optimize** | Konversi ke `public/images/banner-gaming-chair.webp` (< 250 KB). |
| `public/artisan-carpenter-quality.jpg` | 188 KB | **Migrate** | Pindahkan ke `public/images/artisan-carpenter-quality.webp`. |
| `src/assets/images/auth_ruma_interior_1796200692222.jpg` | 720 KB | **Optimize** | Konversi ke `public/images/auth-ruma-interior.webp` (< 250 KB) untuk `/login` & `/register`. |
| `public/assets/aistudio/.gitignore` | 2 B | **Delete** | Sisa artefak AI Studio, tidak diperlukan. |

## 3. Data Lokal & Utilitas (`src/data/` & `src/utils/`)

| File Asal (`legacy-ui/`) | Ukuran | Tindakan | Tujuan / Keterangan |
| :--- | :--- | :--- | :--- |
| `src/data/products.ts` | 55 KB | **Convert to Seed** | Ekstrak seluruh kategori, produk, dan varian (termasuk dimensi cm, harga, warna) menjadi baris SQL di `supabase/seed.sql`. |
| `src/data/rooms.ts` | 2,2 KB | **Convert to Seed** | Ekstrak seluruh data ruangan & koordinat pin hotspot menjadi baris SQL tabel `rooms` & `room_hotspots` di `supabase/seed.sql`. |
| `src/utils/formatters.ts` | 798 B | **Migrate** | Pindahkan fungsi format Rupiah/tanggal ke `src/lib/formatters.ts`. |
| `src/utils/authStorage.ts` | 4,6 KB | **DELETE TOTAL** | **Celah keamanan (localStorage auth).** Dilarang dimigrasi; ganti 100% dengan `@supabase/ssr` (*HttpOnly Cookies*). |

## 4. Peta Migrasi 28 Komponen UI (`src/components/`)

| # | File Asal (`legacy-ui/src/components/`) | Ukuran | Tindakan | Lokasi Target & Integrasi Backend |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `Navbar.tsx` | 57 KB | **Split & Migrate** | `src/components/layout/Navbar.tsx` — Sambungkan state user ke sesi SSR, badge keranjang ke `cart_items`, dan link ke Next.js `<Link>`. |
| 2 | `Footer.tsx` | 29 KB | **Migrate** | `src/components/layout/Footer.tsx` — Server Component statis. |
| 3 | `BottomNav.tsx` | 3,5 KB | **Migrate** | `src/components/layout/BottomNav.tsx` — Navigasi mobile memakai `usePathname()`. |
| 4 | `Skeleton.tsx` | 6,5 KB | **Migrate** | `src/components/layout/Skeleton.tsx` — Gunakan pada `loading.tsx` App Router. |
| 5 | `LandingPage.tsx` | **142 KB** | **Split & Migrate** | Pecah ke `src/components/landing/*`, dipanggil dari `src/app/(shop)/page.tsx` (Server Component) dengan data produk & ruangan dari Supabase. |
| 6 | `SmartRecommendationsSection.tsx` | 26 KB | **Migrate** | `src/components/catalog/SmartRecommendationsSection.tsx` — Ambil data dari PostgreSQL / `/api/recommendations`. |
| 7 | `ShopByRoomModal.tsx` | 26 KB | **Migrate** | `src/components/catalog/ShopByRoomModal.tsx` — Baca `rooms` + `room_hotspots` dari `/api/rooms`. |
| 8 | `CatalogPage.tsx` | 44 KB | **Split & Migrate** | `src/app/(shop)/catalog/page.tsx` + `src/components/catalog/CatalogView.tsx` — Filter sinkron dengan URL `searchParams` & query DB. |
| 9 | `SmartFilterModal.tsx` | 13 KB | **Migrate** | `src/components/catalog/SmartFilterModal.tsx` — Kirim filter `maxLength`, `maxWidth`, `maxHeight`, warna, harga ke `searchParams`. |
| 10 | `ProductCard.tsx` | 10 KB | **Migrate** | `src/components/catalog/ProductCard.tsx` — Gunakan `next/image` & tombol wishlist/compare terhubung DB. |
| 11 | `CompareDrawer.tsx` | 10 KB | **Migrate** | `src/components/catalog/CompareDrawer.tsx` — Bandingkan 2–3 produk berdasarkan dimensi & spesifikasi `product_variants`. |
| 12 | `ProductDetailPage.tsx` | **87 KB** | **Split & Migrate** | `src/app/(shop)/products/[slug]/page.tsx` + `src/components/product/*` — Varian dinamis, stok DB, & daftar `reviews` terverifikasi. |
| 13 | `ProductDetailModal.tsx` | 33 KB | **Migrate** | `src/components/product/ProductDetailModal.tsx` — Pertahankan sebagai *Quick View* di halaman katalog. |
| 14 | `ARViewerModal.tsx` | 12 KB | **Migrate (No SSR)** | `src/components/product/ARViewerModal.tsx` — Wajib dimuat lewat `next/dynamic(..., { ssr: false })`, baca `products.ar_model_url`. |
| 15 | `MoodboardCanvas.tsx` | 41 KB | **Migrate (No SSR)** | `src/app/(shop)/moodboard/page.tsx` + `src/components/moodboard/MoodboardCanvas.tsx` (`ssr: false`) — Simpan & muat `moodboards.canvas_state` dari Supabase. |
| 16 | `WishlistPage.tsx` | 24 KB | **Migrate** | `src/app/(shop)/wishlist/page.tsx` — Sinkronisasi penuh dengan tabel `wishlists`. |
| 17 | `WishlistModal.tsx` | 5,4 KB | **Migrate** | `src/components/account/WishlistModal.tsx` — Drawer/modal cepat dari Navbar. |
| 18 | `AboutUsPage.tsx` | 40 KB | **Migrate** | `src/app/(shop)/about/page.tsx` — Server Component, gunakan gambar teroptimasi `artisan-carpenter-quality.webp`. |
| 19 | `BlogDetailsPage.tsx` | 48 KB | **Split & Migrate** | `src/app/(shop)/blog/[slug]/page.tsx` — Render artikel dari `blog_posts` + tautan `related_product_ids`. |
| 20 | `LoginPage.tsx` | 25 KB | **Refactor Auth** | `src/app/(shop)/login/page.tsx` — Sambungkan ke `supabase.auth.signInWithPassword()`, hapus ketergantungan `authStorage.ts`. |
| 21 | `RegisterPage.tsx` | 27 KB | **Refactor Auth** | `src/app/(shop)/register/page.tsx` — Sambungkan ke `supabase.auth.signUp()` (memicu trigger `handle_new_user`). |
| 22 | `MyAccountPage.tsx` | **91 KB** | **Split & Migrate** | `src/app/(shop)/account/page.tsx` + `src/components/account/{ProfileTab,AddressesTab,OrdersTab,ClaimsTab}.tsx` — Integrasi AES-256-GCM & klaim garansi. |
| 23 | `CartPage.tsx` | 29 KB | **Migrate** | `src/app/(shop)/cart/page.tsx` — Sync `cart_items`, validasi kuantitas 1–20, toggle `include_assembly`. |
| 24 | `CheckoutPage.tsx` | **63 KB** | **Split & Refactor** | `src/app/(shop)/checkout/page.tsx` — Satu-satunya alur transaksi resmi: panggil `/api/shipping/calculate`, `/api/checkout`, dan `window.snap.pay(snap_token)`. |
| 25 | `CheckoutModal.tsx` | 39 KB | **Simplify** | `src/components/checkout/CheckoutModal.tsx` — Hapus logika pembayaran duplikat; ubah menjadi ringkasan mini-cart pengantar ke `/checkout`. |
| 26 | `TrackOrderPage.tsx` | 48 KB | **Refactor Secure** | `src/app/(shop)/track/page.tsx` — Form input `order_code` + `email` ke `POST /api/track` (hanya tampilkan status & timeline non-PII). |
| 27 | `OrderTrackingPage.tsx` | 22 KB | **Migrate** | `src/app/(shop)/orders/[orderCode]/page.tsx` — Detail penuh multi-paket (`shipments` + `shipment_events`), manual rakit, tombol ulasan & klaim garansi. |
| 28 | `OrderTrackingModal.tsx` | 24 KB | **Migrate** | `src/components/tracking/OrderTrackingModal.tsx` — Preview cepat timeline dari tab riwayat pesanan di `/account`. |