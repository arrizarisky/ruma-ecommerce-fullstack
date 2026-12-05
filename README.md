# Ruma. — E-Commerce Furnitur Multifungsi & Dekorasi Hunian Kompak

Platform e-commerce *full-stack serverless* berbahasa Indonesia untuk segmen hunian terbatas (kamar kos, apartemen studio, dan rumah pertama), dibangun menggunakan **Next.js 16.5 App Router**, **TypeScript (`strict: true`)**, **Tailwind CSS v4**, **Supabase (PostgreSQL + Auth + Storage)**, **Upstash Redis Rate Limiter**, dan **Midtrans Snap Sandbox**.

---

## Fitur Utama

1. **Eksplorasi Ruang Kompak & Smart Dimension Filter (`/`, `/catalog`):**
   - Penyaringan furnitur berindeks berdasarkan batas maksimal **Panjang × Lebar × Tinggi (cm)**, jenis ruangan, warna, dan rentang harga.
   - **Shop by Room Interaktif:** Peta pin (*hotspot*) berbasis koordinat `x_percent` dan `y_percent` pada foto ruangan nyata (*Apartemen Studio 21 m²*, *Kamar Kos 3×3.5 m*, dll.).
   - **Compare Drawer & Moodboard Canvas (`/moodboard`):** Bandingkan hingga 3 produk berdampingan dan tata ruang pada kanvas interaktif yang tersinkron ke tabel `moodboards`.
   - **AR Preview (`ARViewerModal`):** Pratinjau dimensi furnitur di ruangan nyata (*client-only* tanpa SSR).
2. **Keranjang, Kalkulasi Kargo Volumetrik & Jasa Perakitan (`/cart`, `/checkout`):**
   - Kalkulasi ongkir server-side menggunakan berat tertagih tertinggi antara berat aktual dan volumetrik: $\lceil \max(\text{weight\_gram}/1000,\ (P \times L \times T)/4000) \rceil \times \text{qty}$.
   - Opsi *add-on* **Jasa Perakitan di Tempat** per item produk.
3. **Pembayaran Aman Midtrans Snap Sandbox & Stok Atomik:**
   - Anti-*price tampering* (harga mutlak diambil di PostgreSQL) dan pemotongan stok atomik via RPC `create_order_atomic` (`SELECT ... FOR UPDATE`).
   - Verifikasi webhook Midtrans memakai `SHA-512` + `crypto.timingSafeEqual` secara idempoten dengan pemulihan stok otomatis (`restore_order_stock_atomic`).
4. **Pelacakan Multi-Paket ala Shopee (`/track`, `/orders/[orderCode]`):**
   - 1 invoice dapat dipecah menjadi $1..N$ resi pengiriman (`shipments`) dengan kronologi `shipment_events` dan peta rute kargo.
   - `/track` bersifat publik terbatas (*rate-limited*) dan **bebas PII** (tidak pernah mengirim alamat rumah, nomor HP, atau nama penerima).
5. **Purna Jual Terverifikasi & Panel Admin Simulator (`/account`, `/admin/*`):**
   - **Verified Reviews:** Maksimal 1 ulasan per `order_item_id` untuk pesanan `delivered`/`completed`, lengkap dengan foto (`review-media`) dan tag ukuran ruang.
   - **Pusat Klaim Garansi Video Privat:** Unggah video *unboxing* `.mp4`/`.webm` (validasi *magic bytes*) ke bucket privat `warranty-evidence` yang hanya diakses via **Signed URL 300 detik**.
   - **Admin Panel (`/admin/shipments`, `/admin/products`, `/admin/claims`):** Pecah paket, geser tahapan kurir 1-klik (*Dikemas → Dijemput → Transit → Diantar → Tiba*), kelola katalog/SKU, dan tinjau klaim garansi.

---

## Arsitektur Keamanan (*Defense-in-Depth*)

```mermaid
flowchart LR
    Browser["Browser / Mobile UI"] -->|HTTPS + Security Headers| Proxy["src/proxy.ts\n(SSR Cookie Refresh + Upstash Rate Limit + Admin Guard)"]
    Proxy --> Shop["Next.js App Router & API\n(Zod v4 z.strictObject + Bounded JSON)"]
    Shop -->|"HttpOnly Cookie (@supabase/ssr)"| RLS[("Supabase PostgreSQL\n19 Tabel RLS + Atomic RPC")]
    Shop -->|"AES-256-GCM (12-Byte IV)"| Crypto["src/lib/crypto.ts\n(Enkripsi PII Server-Side)"]
    Crypto --> RLS
    Shop -->|"Snap API v2"| Midtrans["Midtrans Sandbox"]
    Midtrans -->|"POST Webhook (SHA-512 timingSafeEqual)"| Webhook["/api/webhooks/midtrans"]
    Webhook -->|"service_role RPC"| RLS
    Shop -->|"Magic Bytes Check + TTL 300s"| Storage["Supabase Storage\n(Public Media & Private Warranty Video)"]
```

| Lapisan | Implementasi Teknis |
| :--- | :--- |
| **Autentikasi & Sesi** | `@supabase/ssr` murni berbasis **HttpOnly Cookies** (`src/proxy.ts` + `src/lib/supabase/server.ts`). Tidak ada token/sesi di `localStorage` atau `sessionStorage`. |
| **Enkripsi PII at Rest** | Kolom `profiles.phone_encrypted`, `user_addresses.{phone,address}_encrypted`, dan `orders.shipping_address_encrypted` dienkripsi server-side memakai **AES-256-GCM** (`ivHex:authTagHex:cipherHex`, IV 12-byte unik per record). |
| **Isolasi `service_role`** | `src/lib/supabase/admin.ts` (`server-only`) hanya boleh diimpor di `/api/webhooks/midtrans`, `/api/track`, `/api/checkout`, dan `/api/admin/**`. |
| **Rate Limiting** | Upstash Redis sliding window (`5 req/min` pada `/api/auth/*` & `/api/checkout`; `10 req/min` pada `/api/track`), *fail-closed* di produksi jika Redis tidak terkonfigurasi. |
| **Validasi Input & Upload** | Seluruh payload API divalidasi dengan Zod v4 (`z.strictObject()` / `z.looseObject()` khusus webhook) dan batas byte eksplisit; upload gambar/video diverifikasi lewat **magic bytes**. |
| **HTTP Security Headers** | `Content-Security-Policy` (whitelist Midtrans Sandbox & Supabase), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy` di `next.config.ts`. |

---

## Struktur Direktori

```text
ruma-ecommerce-fullstack/
├── AGENTS.md
├── next.config.ts
├── docs/
│   ├── PRD_TRD.md                 # Spesifikasi produk & arsitektur teknis
│   ├── erd.md                     # Skema 19 entitas PostgreSQL + RLS + RPC
│   ├── MIGRATION_MAP.md           # Arsip pemetaan migrasi UI awal -> App Router
│   └── DEMO_GUIDE.md              # Skenario presentasi & verifikasi akademik
├── public/
│   └── images/                    # 6 aset .webp teroptimasi (< 185 KB)
├── scripts/
│   ├── test-crypto.ts             # Uji AES-256-GCM (round-trip & tamper detection)
│   ├── test-checkout-core.ts      # Uji volumetrik, SHA-512 Midtrans, & order code
│   ├── test-phase4a-tracking.ts   # Uji state machine multi-paket & RLS tracking
│   ├── test-phase4b-aftersales.ts # Uji magic bytes, signed URL, & after-sales
│   ├── test-phase5-security.ts    # Audit statis keamanan & bundle produksi
│   └── simulate-midtrans-webhook.ts
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql
│   │   ├── 0002_rls_policies.sql
│   │   ├── 0003_atomic_checkout_rpc.sql
│   │   ├── 0004_rooms_and_blog.sql
│   │   ├── 0005_product_presentation.sql
│   │   └── 0006_storage_rls_policies.sql
│   └── seed.sql                   # Data awal kategori, produk, varian, rooms, & blog
└── src/
    ├── proxy.ts                   # Auth refresh, route guard, & auth rate limiter
    ├── app/
    │   ├── layout.tsx, error.tsx, not-found.tsx, robots.ts, sitemap.ts
    │   ├── (shop)/                # Halaman publik & pelanggan
    │   ├── (admin)/admin/         # Panel admin (/shipments, /products, /claims)
    │   └── api/                   # Route Handlers tervalidasi Zod v4
    ├── components/                # Komponen modular per domain
    ├── lib/                       # crypto, midtrans, shipping, ratelimit, storage, supabase, validators
    └── types/                     # Definisi TypeScript strict & skema database
```

---

## Environment Variables

Salin `.env.example` menjadi `.env.local` sebelum menjalankan aplikasi:

### Variabel Publik (`NEXT_PUBLIC_*` — Hanya 3 Variabel Diizinkan)

| Variabel | Keterangan |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase (`https://<project-ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / Anon key Supabase (tunduk penuh pada RLS). |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Client key Midtrans Sandbox (`SB-Mid-client-...`) untuk memuat Snap.js. |

### Variabel Server-Only (Dilarang Keras Memakai Prefiks `NEXT_PUBLIC_`)

| Variabel | Keterangan |
| :--- | :--- |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret / Service Role key Supabase (khusus `src/lib/supabase/admin.ts`). |
| `MIDTRANS_SERVER_KEY` | Server key Midtrans Sandbox (`SB-Mid-server-...`) untuk Snap API & signature. |
| `MIDTRANS_SIGNATURE_SECRET_KEY` | Opsional; fallback otomatis ke `MIDTRANS_SERVER_KEY` jika kosong. |
| `PII_ENCRYPTION_KEY` | Kunci 32-byte (64 karakter hex) untuk enkripsi AES-256-GCM PII. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `UPSTASH_REDIS_REST_URL` | Endpoint REST Upstash Redis untuk rate limiter produksi. |
| `UPSTASH_REDIS_REST_TOKEN` | Token autentikasi Upstash Redis. |
| `RAJAONGKIR_API_KEY` | Opsional; otomatis fallback ke matriks kargo internal jika kosong. |
| `SITE_URL` | Opsional; origin situs server-side (di Vercel otomatis memakai `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`). |

---

## Setup Lokal & Pengujian

### 1. Instalasi & Database Supabase
1. Pasang dependensi: `npm install`
2. Di **Supabase SQL Editor**, jalankan migrasi secara berurutan: `0001_initial_schema.sql` → `0002_rls_policies.sql` → `0003_atomic_checkout_rpc.sql` → `0004_rooms_and_blog.sql` → `0005_product_presentation.sql` → `0006_storage_rls_policies.sql`.
3. Jalankan `supabase/seed.sql` untuk mengisi katalog produk, ruangan *Shop by Room*, dan artikel blog.
4. Buat dua akun uji di **Supabase Auth → Users**: `customer@ruma.test` dan `admin@ruma.test` (password: `RumaDemo#2026`, centang *Auto Confirm*), lalu ubah role admin via SQL:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE id = '<UUID_ADMIN>';
   ```

### 2. Menjalankan Server & Suite Pengujian

```powershell
# Jalankan development server
npm run dev

# Suite regresi & audit keamanan
npm run test:crypto       # Uji enkripsi-dekripsi AES-256-GCM (1.000+ kasus)
npm run test:checkout     # Uji kalkulasi kargo volumetrik, order code, & signature SHA-512
npm run test:tracking     # Uji state machine multi-paket & isolasi tracking non-PII
npm run test:aftersales   # Uji magic bytes upload, Signed URL 300s, & after-sales
npm run test:security     # Audit statis keamanan, allowlist admin, SEO, & bundle produksi

# Simulasi webhook Midtrans lokal (saat `npm run dev` aktif)
npm run webhook:simulate -- --order RUMA-2026-XXXXXX --amount 1250000 --status settlement

# Verifikasi typegen, TypeScript strict, ESLint, & production build
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```

---

## Deployment ke Vercel

1. Hubungkan repositori ke **Vercel** dan pastikan *Framework Preset* adalah **Next.js**.
2. Isi seluruh variabel dari `.env.example` pada **Vercel → Project Settings → Environment Variables**.
3. Setelah *deploy* sukses, salin domain produksi (`https://<domain-anda>.vercel.app`) lalu daftarkan **Payment Notification URL** di **Midtrans Sandbox Dashboard → Settings → Configuration** menjadi:
   ```text
   https://<domain-anda>.vercel.app/api/webhooks/midtrans
   ```
4. Buka `/login` dan gunakan skenario pada [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md) untuk menguji alur *end-to-end*.
