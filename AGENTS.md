# AGENTS.md — Kontrak Eksekusi AI Coding Agent (RUMA E-Commerce)

Dokumen ini adalah panduan teknis wajib bagi seluruh AI coding agent (termasuk Google Antigravity) untuk memigrasi prototipe UI Vite+React pada `legacy-ui/` menjadi aplikasi produksi **Next.js App Router + Supabase PostgreSQL + Midtrans Sandbox** yang aman dan siap *deploy* di **Vercel (Free Tier)**.

**ATURAN BACA WAJIB:** Sebelum menulis atau mengubah kode, baca penuh `docs/PRD_TRD.md`, `docs/erd.md`, `legacy-ui/MIGRATION_MAP.md`, serta seluruh file di `supabase/migrations/`. Jangan membuat tabel, kolom, atau endpoint di luar spesifikasi tersebut.

---

## 1. Aturan Migrasi Prototipe `legacy-ui/`

Folder `legacy-ui/` menyimpan kode asli dari repositori `arrizarisky/rumafurniture` (Vite + React + TypeScript).

1. **Pertahankan 100% Estetika Visual:**
   * Pertahankan palet warna *Modern Clean Minimalism* (`#FFFFFF`, `#F9F9F9`, `#F2F2F2`, `#222222`, aksen *Muted Sage Green* `#7A907C` / *Terracotta* `#C27A62`), tipografi, *whitespace*, animasi halus, dan layout mobile-first dari `legacy-ui/src/components/`.
   * Jangan mengganti desain dengan komponen generik atau memasang UI library berat yang merusak token CSS `legacy-ui/src/index.css`.
2. **Pecah File Monolitik Saat Migrasi:**
   * Jangan menyalin mentah file besar beserta *mock state*-nya. Pecah komponen berikut menjadi sub-komponen modular di `src/components/`:
     * `LandingPage.tsx` (142 KB) → pecah per section (`HeroSection`, `CategoryGrid`, `ShopByRoomPreview`, `FeaturedProducts`, `ArtisanQualitySection`, dll.).
     * `MyAccountPage.tsx` (91 KB) → pecah per tab (`ProfileTab`, `AddressesTab`, `OrdersTab`, `ClaimsTab`).
     * `ProductDetailPage.tsx` (87 KB) → pecah menjadi `ProductGallery`, `VariantSelector`, `DimensionSpecs`, `VerifiedReviews`.
     * `CheckoutPage.tsx` (63 KB), `Navbar.tsx` (57 KB), `TrackOrderPage.tsx` (48 KB), `BlogDetailsPage.tsx` (48 KB).
3. **Daftar Penghapusan & Deprekasi Wajib:**
   * **HAPUS TOTAL `legacy-ui/src/utils/authStorage.ts`.** Dilarang keras memigrasi penyimpanan sesi/user berbasis `localStorage` atau `sessionStorage`.
   * **Gantikan `legacy-ui/src/App.tsx`** dengan sistem *routing* berbasis folder Next.js App Router (`src/app/`).
   * **Konversi `legacy-ui/src/data/products.ts` & `legacy-ui/src/data/rooms.ts`** menjadi data SQL pada `supabase/seed.sql` — dilarang me-hardcode katalog di bundle client.
   * **Hilangkan duplikasi alur transaksi:** Jadikan `/checkout` (`CheckoutPage.tsx`) sebagai satu-satunya gerbang pembayaran Midtrans Snap; ubah `CheckoutModal.tsx` hanya menjadi ringkasan pesanan / *drawer* pengantar menuju `/checkout`.
4. **Optimasi Aset & Komponen Browser-Only:**
   * Kompresi `legacy-ui/public/chair-transparant.png` (6,7 MB), `banner-wood-chair.png`, `banner-gaming-chair.png`, dan `auth_ruma_interior_1796200692222.jpg` ke format `.webp` (< 300 KB) di `public/images/` dan render dengan `next/image`.
   * Bungkus `ARViewerModal.tsx` dan `MoodboardCanvas.tsx` dengan `next/dynamic(..., { ssr: false })` untuk mencegah *hydration error*.

---

## 2. Tech Stack & Isolasi Klien Supabase

| Komponen | Paket / Standar Wajib | Larangan |
| :--- | :--- | :--- |
| **Framework** | Next.js 15+ App Router, TypeScript `strict: true` | Dilarang membuat backend server terpisah. |
| **Auth** | `@supabase/ssr` (HttpOnly Cookies) | Dilarang `@supabase/auth-helpers-nextjs` atau `localStorage`. |
| **Validasi** | `zod` dengan `.strict()` | Dilarang menerima `req.json()` mentah tanpa validasi. |
| **Kriptografi** | Node.js `node:crypto` | Dilarang library kriptografi tidak terverifikasi. |
| **Rate Limit** | `@upstash/ratelimit` + `@upstash/redis` | Dilarang membiarkan rute auth, checkout, dan track tanpa rate limiter. |

Aturan 3 Klien Supabase:
* `src/lib/supabase/client.ts` — Browser client (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), tunduk penuh pada RLS (khusus pembacaan publik/anonim atau Realtime).
* `src/lib/supabase/server.ts` — Server Components, Server Actions & API Routes terautentikasi (membaca sesi via *HttpOnly Cookies*). **Catatan Wajib (Fase 2B–4):** Karena cookie sesi memakai `httpOnly: true`, seluruh mutasi dan baca data terautentikasi (Wishlist, Cart, Moodboard, Alamat, Review, Klaim, dll.) **wajib** melalui Server Actions atau Route Handlers (`server.ts`), bukan langsung dari `client.ts`.
* `src/lib/supabase/admin.ts` — Memakai `SUPABASE_SERVICE_ROLE_KEY`. **Hanya boleh diimpor di:**
  1. `src/app/api/webhooks/midtrans/route.ts` (setelah signature SHA-512 terverifikasi),
  2. `src/app/api/track/route.ts` (hanya mengembalikan data status/event non-PII),
  3. `src/app/api/admin/**/route.ts` (setelah verifikasi `profiles.role === 'admin'`),
  4. `src/app/api/checkout/route.ts` (setelah verifikasi `supabase.auth.getUser()` & validasi Zod; RPC `create_order_atomic` dibatasi hanya untuk `service_role`).

---

## 3. Kontrak Keamanan (ZERO TOLERANCE)

Pelanggaran pada poin mana pun di bawah ini adalah **critical bug** yang wajib diperbaiki segera:

1. **Anti-Price Tampering & Volumetrik Server-Side:**
   * `POST /api/checkout` hanya menerima `{ address_id, courier_service, items: [{ variant_id, quantity, include_assembly }] }`.
   * `quantity` dibatasi `z.number().int().min(1).max(20)`.
   * Harga mutlak dan biaya rakit diambil di server/PostgreSQL.
   * Rumus berat kargo tertagih:
     ```ts
     const actualWeightKg = variant.weight_gram / 1000;
     const volumetricWeightKg = (variant.length_cm * variant.width_cm * variant.height_cm) / 4000;
     const chargeableWeightKg = Math.ceil(Math.max(actualWeightKg, volumetricWeightKg)) * quantity;
     ```
2. **Pemotongan Stok Atomik:** Wajib menggunakan PostgreSQL RPC `create_order_atomic` (`SELECT ... FOR UPDATE`). Dilarang memisahkan `SELECT stock` lalu `UPDATE stock` di TypeScript.
3. **Enkripsi PII (AES-256-GCM):** Kolom `profiles.phone_encrypted`, `user_addresses.phone_encrypted`, `user_addresses.address_encrypted`, dan `orders.shipping_address_encrypted` wajib dienkripsi di `src/lib/crypto.ts` (algoritma `aes-256-gcm`, kunci 32-byte dari `PII_ENCRYPTION_KEY`, IV 12-byte acak unik per record, format simpan `ivHex:authTagHex:cipherHex`).
4. **Verifikasi Webhook Midtrans:** `POST /api/webhooks/midtrans` wajib menghitung `SHA-512(order_id + status_code + gross_amount + process.env.MIDTRANS_SERVER_KEY)` dan membandingkannya menggunakan `crypto.timingSafeEqual`. Kembalikan HTTP `403` jika tidak cocok. Proses wajib idempoten dan memanggil `restore_order_stock_atomic` saat status `expire`/`cancel`/`deny`.
5. **Tracking Publik Non-PII (`POST /api/track`):** Wajib meminta pasangan `{ order_code, email }`, dibatasi Upstash Rate Limit (`10 req/menit`), dan **dilarang mengembalikan alamat, nomor HP, atau nama penerima** dalam respons JSON.
6. **Row Level Security & Anti-IDOR:** RLS aktif di semua 19 tabel; user dilarang mengubah `profiles.role`; semua ID memakai UUIDv4 dan nomor order memakai generator acak `RUMA-YYYY-XXXXXX` (`crypto.randomBytes`).
7. **Environment Variables, Headers & Storage:**
   * Hanya 3 variabel publik yang diizinkan memakai prefiks `NEXT_PUBLIC_`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`.
   * Pasang CSP (izinkan eksplisit `app.sandbox.midtrans.com` dan domain Supabase), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, dan `Referrer-Policy` di `next.config.ts`.
   * Bucket `warranty-evidence` bersifat **Private** dan diakses hanya via *Signed URL* maksimal 300 detik.

---

## 4. Checklist Eksekusi Bertahap (Phased Plan)

Eksekusi tepat satu fase per sesi/rencana. Jangan lanjut ke fase berikutnya sebelum gerbang verifikasi (**Gate**) lulus tanpa error.

### Fase 0: Setup Next.js, Keamanan Dasar & Optimasi Aset
- [ ] Inisialisasi Next.js App Router (`--typescript --tailwind --eslint --app --src-dir`) dan pasang dependensi (`@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `@upstash/ratelimit`, `@upstash/redis`).
- [ ] Pindahkan & optimasi aset dari `legacy-ui/public/` & `legacy-ui/src/assets/images/` ke `public/images/` (konversi PNG/JPG besar ke `.webp` < 300 KB).
- [ ] Pindahkan styling `legacy-ui/src/index.css` ke `src/app/globals.css`, `legacy-ui/src/utils/formatters.ts` ke `src/lib/formatters.ts`, dan buat `src/types/database.ts`.
- [ ] Konfigurasi `next.config.ts` (HTTP Security Headers + `images.remotePatterns`), buat `.env.example`, dan implementasikan `src/lib/crypto.ts` (AES-256-GCM + skrip uji *round-trip*).
- **Gate 0:** `npx tsc --noEmit` dan uji enkripsi-dekripsi AES-256-GCM lulus 100%.

### Fase 1: Migrasi Database & Seed Data Prototipe
- [ ] Simpan dan terapkan 5 migrasi berurutan numerik (`0001` → `0005`): `0001_initial_schema.sql`, `0002_rls_policies.sql`, `0003_atomic_checkout_rpc.sql`, `0004_rooms_and_blog.sql`, `0005_product_presentation.sql`.
- [ ] Konversi seluruh produk di `legacy-ui/src/data/products.ts` dan ruangan di `legacy-ui/src/data/rooms.ts` ke `supabase/seed.sql` (lengkap dengan sampel `blog_posts` dan panduan pembuatan akun demo `customer@ruma.test` & `admin@ruma.test`).
- **Gate 1:** Seluruh SQL migrasi & seed berhasil dijalankan di Supabase; uji RLS memblokir akses silang antar user.

### Fase 2: Auth, Layout Global & Migrasi Eksplorasi (Publik)
- [ ] Implementasikan `src/lib/supabase/{client,server,admin}.ts`, `src/lib/ratelimit.ts`, dan `src/middleware.ts` (refresh cookie, proteksi `/checkout`, `/account`, `/orders`, `/admin`, serta rate limit).
- [ ] Migrasi `Navbar.tsx`, `Footer.tsx`, `BottomNav.tsx`, `Skeleton.tsx`, `LoginPage.tsx`, `RegisterPage.tsx` (tanpa `authStorage.ts`).
- [ ] Migrasi `LandingPage.tsx`, `SmartRecommendationsSection.tsx`, `CatalogPage.tsx`, `ProductCard.tsx`, `SmartFilterModal.tsx`, `CompareDrawer.tsx`, `ShopByRoomModal.tsx`, `AboutUsPage.tsx`, dan `BlogDetailsPage.tsx` terhubung ke PostgreSQL + API `/api/rooms`, `/api/recommendations`, `/api/blog`.
- [ ] Migrasi `ProductDetailPage.tsx`, `ProductDetailModal.tsx`, `ARViewerModal.tsx` (`dynamic ssr: false`), `MoodboardCanvas.tsx` (`dynamic ssr: false` + sync `moodboards`), `WishlistPage.tsx`, dan `WishlistModal.tsx`.
- **Gate 2:** `npm run build` lulus; filter batas dimensi (cm), *Shop by Room*, dan *Moodboard* tersimpan ke database.

### Fase 3: Akun Terenkripsi, Keranjang, Ongkir & Checkout Midtrans Sandbox
- [ ] Migrasi `MyAccountPage.tsx` (terpecah per tab) + implementasi `GET/POST/PATCH/DELETE /api/addresses` (AES-256-GCM).
- [ ] Migrasi `CartPage.tsx`, `CheckoutPage.tsx`, dan konversi `CheckoutModal.tsx` menjadi ringkasan pengantar ke `/checkout`.
- [ ] Implementasikan `src/lib/shipping.ts` + `POST /api/shipping/calculate`, `src/lib/midtrans.ts`, `POST /api/checkout` (anti-*price tampering* + RPC `create_order_atomic`), dan `POST /api/webhooks/midtrans` (verifikasi SHA-512 `timingSafeEqual` + auto-restock).
- **Gate 3:** Payload checkout manipulatif (`price: 1`) ditolak Zod / tetap menagih harga DB; webhook palsu mengembalikan HTTP `403`; simulasi pembayaran Midtrans mengubah status order menjadi `paid`.

### Fase 4: Multi-Package Tracking, Purna Jual & Panel Admin Simulator
- [ ] Migrasi `TrackOrderPage.tsx` (`/track` → `POST /api/track` non-PII) dan `OrderTrackingPage.tsx` + `OrderTrackingModal.tsx` (`/orders/[orderCode]` → detail multi-paket + panduan rakit).
- [ ] Implementasikan `POST /api/reviews` (wajib terverifikasi `delivered`/`completed` + tag ukuran ruang) dan `POST/GET /api/claims` (unggah video ke bucket privat `warranty-evidence` + Signed URL).
- [ ] Bangun Dashboard Admin (`/admin/shipments`, `/admin/products`, `/admin/claims`) beserta API `/api/admin/*` dan tombol simulator 1-klik untuk memecah paket dan menggeser tahapan status kurir ala Shopee.
- **Gate 4:** Siklus penuh *end-to-end* (Checkout → Bayar Sandbox → Admin Split Paket & Geser Status ke `delivered` → Lacak Resi → Tulis Ulasan Terverifikasi → Ajukan Klaim Garansi) berhasil tanpa error.

### Fase 5: Audit Keamanan Akhir & Deployment Vercel
- [ ] Audit keamanan: pastikan 0 referensi `authStorage.ts`/`localStorage` auth, 0 kebocoran kunci rahasia di bundle client, dan seluruh header keamanan aktif.
- [ ] Sediakan panduan demo singkat di UI (kredensial demo + link Midtrans Payment Simulator) untuk mempermudah pengujian dosen.
- [ ] Hapus `legacy-ui/` dari tracked git / pastikan masuk `.gitignore`, jalankan `npx tsc --noEmit && npm run lint && npm run build`.
- [ ] Deploy ke Vercel, isi seluruh Environment Variables, dan daftarkan Notification URL Midtrans Sandbox ke `https://<domain-vercel>/api/webhooks/midtrans`.

---

## 5. Protokol Kerja Agent
1. Wajib membuat *Implementation Plan* sebelum mengedit lebih dari 3 file sekaligus.
2. Kembalikan pesan error HTTP yang aman dan generik (`{ error: "..." }`) ke client; log detail stack trace hanya di sisi server.
3. Di akhir setiap fase, laporkan daftar file yang dibuat/diubah, hasil verifikasi `tsc`/`lint`/`build`, dan langkah manual apa pun yang harus dilakukan pengguna di Dashboard Supabase, Upstash, atau Midtrans.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
