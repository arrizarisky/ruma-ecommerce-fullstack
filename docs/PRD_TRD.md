# Product & Technical Requirements Document (PRD & TRD) — RUMA E-Commerce

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | RUMA — E-Commerce Furnitur Multifungsi & Dekorasi Ruang Terbatas |
| **Versi Dokumen** | 2.1 (Full Consolidated — Tersinkronisasi dengan Prototipe UI `arrizarisky/rumafurniture`) |
| **Durasi Pengembangan** | 16 Minggu (Mengacu Proposal Bisnis) |
| **Arsitektur Target** | Full-Stack Serverless (Next.js App Router + Supabase PostgreSQL + Vercel Free Tier) |
| **Payment Gateway** | Midtrans Snap API v2 (Mode Sandbox — VA, QRIS, E-Wallet, Cicilan 0%) |
| **Gaya Desain** | Modern Clean Minimalism (Mobile-First, Migrasi dari Google AI Studio React+TS) |

---

# BAGIAN 1: PRODUCT REQUIREMENTS DOCUMENT (PRD)

## 1.1 Latar Belakang & Ringkasan Eksekutif
Kebutuhan rumah tangga terhadap furnitur dan dekorasi bersifat berkelanjutan, sementara pergeseran konsumen urban ke belanja digital membuka peluang besar pada segmen hunian terbatas (kamar kos, apartemen studio, rumah pertama). **RUMA** hadir sebagai platform e-commerce furnitur *end-to-end* yang mencakup pencarian berbasis dimensi ruang, inspirasi ruangan interaktif (*Shop by Room*), kustomisasi varian, *Moodboard* kanvas, pratinjau AR, kalkulasi ongkir kargo volumetrik, opsi jasa perakitan di tempat, pembayaran cicilan/digital melalui Midtrans Sandbox, hingga pelacakan pengiriman multi-paket layaknya Shopee.

## 1.2 Analisis Kompetitor & Diferensiasi

| Kompetitor | Jenis | Kelebihan | Kelemahan | Diferensiasi RUMA |
| :--- | :--- | :--- | :--- | :--- |
| **Informa** | Langsung | Jaringan toko fisik luas & katalog daring mapan. | Harga cenderung premium, kurang fokus pada furnitur ruang kecil. | Fokus furnitur multifungsi terjangkau + *Smart Dimension Filter* (batas P x L x T). |
| **IKEA** | Langsung | Desain modern, harga kompetitif kelas menengah. | Toko fisik terbatas di kota besar, ongkir luar kota mahal, perakitan mandiri merepotkan. | Kalkulasi kargo ekonomis ke kota Tier-2/3 + *add-on* **Jasa Perakitan di Tempat**. |
| **Toko Mebel Konvensional** | Tidak Langsung | Bisa negosiasi harga & cek kualitas fisik langsung. | Tidak melayani pembelian daring, tanpa standar garansi transparan. | Transaksi *end-to-end* daring, *live tracking* transparan, dan Pusat Klaim Garansi berbasis video *unboxing*. |

## 1.3 Target Pasar & Persona Pengguna
* **Demografis:** Usia 22–40 tahun, pekerja kelas menengah dan pasangan muda yang baru menghuni kamar kos, apartemen, atau rumah pertama.
* **Geografis:** Kawasan urban dan sub-urban (Jabodetabek, Medan, Surabaya, Bandung) dengan kesiapan ekspansi kargo ke kota Tier-2/3.
* **Psikografis:** Menyukai gaya hidup praktis, menghargai desain fungsional untuk ruang sempit, dan kritis terhadap rasio kualitas-harga.
* **Perilaku:** Terbiasa riset dimensi & membaca ulasan bergambar sebelum membeli, memanfaatkan cicilan 0% / PayLater, serta mengharapkan pelacakan pengiriman yang transparan.

## 1.4 Spesifikasi Fitur Fungsional & Kriteria Penerimaan

| Kode | Modul & Fitur | Komponen UI Sumber (`legacy-ui`) | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- | :--- | :--- |
| **F-01** | **Beranda & Rekomendasi Pintar** | `LandingPage.tsx`, `SmartRecommendationsSection.tsx`, `Navbar.tsx`, `Footer.tsx`, `BottomNav.tsx` | P0 | Menampilkan hero, kategori ruangan, produk unggulan, dan rekomendasi dinamis dari PostgreSQL berdasarkan kategori/dimensi/popularitas. |
| **F-02** | **Katalog & Smart Dimension Filter** | `CatalogPage.tsx`, `SmartFilterModal.tsx`, `ProductCard.tsx`, `Skeleton.tsx` | P0 | Pengguna dapat memfilter furnitur berdasarkan batas maksimal **Panjang, Lebar, Tinggi (cm)**, jenis ruangan, harga, dan warna dengan kueri berindeks pada `product_variants`. |
| **F-03** | **Shop by Room Interaktif** | `ShopByRoomModal.tsx`, `src/data/rooms.ts` | P0 | Menampilkan foto ruangan terdekorasi (misal: *Kamar Kos 3x3m*) dengan titik pin (*hotspot*) berbasis koordinat `x_percent`, `y_percent` yang dapat diklik untuk melihat harga/varian dan membeli produk terkait. |
| **F-04** | **Detail Produk, Kustomisasi & Quick View** | `ProductDetailPage.tsx`, `ProductDetailModal.tsx` | P0 | Pemilihan warna kain/kayu & material mengubah foto, SKU, dimensi (cm), stok tersisa, dan harga secara *real-time*. `ProductDetailModal` berfungsi sebagai *Quick View* di katalog, sedangkan `ProductDetailPage` melayani rute `/products/[slug]`. |
| **F-05** | **AR Preview ("Lihat di Ruanganmu")** | `ARViewerModal.tsx` | P1 | Modal pratinjau 3D/AR memuat aset `.glb`/`.usdz` via WebXR/`<model-viewer>` (dimuat *client-only* tanpa SSR) untuk memvisualisasikan ukuran furnitur di ruang pengguna. |
| **F-06** | **Wishlist, Compare & Moodboard** | `WishlistPage.tsx`, `WishlistModal.tsx`, `CompareDrawer.tsx`, `MoodboardCanvas.tsx` | P0 | Menyimpan produk ke `wishlists`, membandingkan 2–3 produk secara berdampingan (dimensi, bahan, berat, harga), serta menyusun kanvas `moodboards` yang menyimpan posisi item (`canvas_state` JSONB) ke database. |
| **F-07** | **Editorial Blog & Profil Brand** | `BlogDetailsPage.tsx`, `AboutUsPage.tsx` | P1 | Artikel tips penataan ruang terbatas disimpan pada tabel `blog_posts` (`/blog/[slug]`) lengkap dengan daftar produk terkait yang dapat langsung diklik; halaman `/about` menampilkan cerita pengrajin & kualitas RUMA. |
| **F-08** | **Autentikasi & Dashboard Akun** | `LoginPage.tsx`, `RegisterPage.tsx`, `MyAccountPage.tsx` | P0 | Registrasi/login memakai Supabase Auth (*HttpOnly Cookie*). `MyAccountPage` memiliki tab Profil, Buku Alamat (terenkripsi AES-256-GCM), Riwayat Pesanan, dan Klaim Garansi. |
| **F-09** | **Keranjang, Ongkir Kargo & Checkout Midtrans** | `CartPage.tsx`, `CheckoutPage.tsx`, `CheckoutModal.tsx` | P0 | Mengatur kuantitas (1–20), mencentang opsi **Tambah Jasa Rakit**, menghitung ongkir berdasarkan berat tertinggi (aktual vs volumetrik), dan menyelesaikan pembayaran melalui pop-up **Midtrans Snap Sandbox**. `CheckoutModal` hanya bertindak sebagai ringkasan cepat menuju `/checkout`. |
| **F-10** | **Pelacakan Multi-Paket & Lacak Cepat** | `TrackOrderPage.tsx`, `OrderTrackingPage.tsx`, `OrderTrackingModal.tsx` | P0 | `/track` melayani lacak cepat publik berbasis `order_code` + `email` (output non-PII). `/orders/[orderCode]` khusus pemilik akun menampilkan *multi-package tracking* (1 invoice bisa memiliki beberapa resi `shipments` + kronologi `shipment_events`). |
| **F-11** | **Purna Jual (Manual Rakit, Ulasan, Garansi)** | Integrasi di `OrderTrackingPage.tsx` & `MyAccountPage.tsx` | P0 | Pesanan berstatus `delivered`/`completed` membuka tautan panduan rakit digital (`assembly_manual_url`), form *Verified Review* bertag ukuran ruang (maksimal 1 ulasan per `order_item_id`), dan pengajuan *Warranty Claim* dengan unggah video *unboxing*. |
| **F-12** | **Panel Admin & Simulator Logistik** | Komponen Admin Baru (`/admin/*`, selaras gaya UI RUMA) | P0 | Dashboard khusus `role = 'admin'` untuk kelola produk, memecah pesanan menjadi beberapa paket pengiriman, memajukan status resi 1-klik (*Dikemas → Dijemput → Transit → Diantar → Tiba*), dan meninjau klaim garansi. |

## 1.5 Alur Pengguna End-to-End
1. **Eksplorasi:** Pengunjung masuk ke `/` atau `/catalog` → memakai *Smart Dimension Filter* (misal panjang maks 100 cm) atau klik pin di *Shop by Room* → membandingkan produk di *CompareDrawer* atau menata di `/moodboard`.
2. **Simpan & Autentikasi:** Pengguna menyimpan ke *Wishlist* atau *Cart*, lalu login/register di `/login` atau `/register` menggunakan sesi *HttpOnly Cookie*.
3. **Alamat & Checkout:** Pengguna mengisi alamat pengiriman (otomatis dienkripsi AES-256-GCM di server) → masuk ke `/checkout` → memilih opsi **Jasa Rakit** & kurir kargo → menekan **Bayar Sekarang** → menyelesaikan transaksi simulasi di **Midtrans Snap Sandbox**.
4. **Verifikasi & Tracking:** Webhook Midtrans memverifikasi tanda tangan SHA-512 dan memperbarui pesanan menjadi `paid` → Admin membuka `/admin/shipments` untuk membuat resi (bisa multi-paket) dan menggeser tahapan pengiriman → Pembeli memantau *timeline* *real-time* di `/orders/[orderCode]` atau `/track`.
5. **Purna Jual:** Setelah paket berstatus `delivered`, pembeli dapat mengunduh panduan rakit digital, memberikan ulasan terverifikasi dengan foto + label ruang (misal `Kos 3x3m`), atau mengunggah video *unboxing* untuk klaim garansi.

## 1.6 Panduan Gaya Desain (Modern Clean Minimalism)
* **Palet Warna:** Latar utama Putih Bersih (`#FFFFFF`) & *Off-White* (`#F9F9F9`), kartu/permukaan Abu-abu Sangat Muda (`#F2F2F2`), teks utama *Charcoal* (`#222222`), warna aksen tombol CTA *Muted Sage Green* (`#7A907C`) atau *Terracotta* (`#C27A62`).
* **Tipografi:** Sans-serif geometris (`Plus Jakarta Sans` atau `Inter`) dengan kontras jelas antara nama produk, dimensi, dan harga.
* **Prinsip UI:** *Whitespace* lega, sudut melengkung halus (`8px`–`12px`), hindari garis *border* gelap/tebal (pakai kontras permukaan atau bayangan tipis), ikon *thin line* (`lucide-react`), serta navigasi bawah (`BottomNav`) dan CTA *sticky* pada tampilan seluler.

## 1.7 Roadmap Pengembangan (16 Minggu)

| Fase | Minggu | Fokus & Target Deliverable |
| :--- | :--- | :--- |
| **Fase 0–1: Fondasi & Database** | Minggu 1–3 | Setup Next.js App Router, optimasi aset prototipe, migrasi SQL penuh (ERD, RLS, RPC atomik, Rooms & Blog), seed data dari `products.ts` & `rooms.ts`, helper AES-256-GCM. |
| **Fase 2: Auth & Eksplorasi UI** | Minggu 4–6 | Supabase Auth (`@supabase/ssr`), middleware proteksi rute, migrasi Beranda, Katalog, Smart Filter, Shop by Room, Compare, Detail Produk, AR Viewer, Moodboard, Wishlist, Blog & About. |
| **Fase 3: Checkout & Midtrans** | Minggu 7–10 | Alamat terenkripsi, keranjang + jasa rakit, kalkulator kargo volumetrik, `POST /api/checkout` anti-*price tampering*, Midtrans Snap Sandbox, dan webhook verifikasi SHA-512. |
| **Fase 4: Tracking, Purna Jual & Admin** | Minggu 11–13 | Halaman `/track` (non-PII) & `/orders/[orderCode]` (multi-paket), Panel Admin Simulator (`/admin/shipments`, `/admin/products`, `/admin/claims`), *Verified Reviews* & *Warranty Claims*. |
| **Fase 5: Hardening, UAT & Deploy** | Minggu 14–16 | Upstash Rate Limit, HTTP Security Headers, audit penetrasi dasar (anti-tampering, anti-IDOR, anti-XSS), halaman panduan demo dosen, dan *deployment* produksi di Vercel. |

---

# BAGIAN 2: TECHNICAL REQUIREMENTS DOCUMENT (TRD)

## 2.1 Arsitektur Sistem

```mermaid
flowchart LR
    Client["Browser / Mobile\n(Next.js React + TS)"] -->|HTTPS TLS 1.3| Edge["Vercel Edge Middleware\n(Auth Refresh + Security Headers + Upstash Rate Limit)"]
    Edge --> App["Next.js App Router\n(Server Components + API Routes)"]
    App -->|"@supabase/ssr (HttpOnly Cookie)"| Auth["Supabase Auth\n(Bcrypt Hashing)"]
    App -->|"Parameterized SQL + RLS + Atomic RPC"| DB[("Supabase PostgreSQL\n+ PII AES-256-GCM")]
    App -->|"Public Media & Private Signed URL"| Storage["Supabase Storage"]
    App -->|"Server-Side Snap Token"| Midtrans["Midtrans Snap Sandbox"]
    Midtrans -->|"POST Webhook (SHA-512 Timing-Safe)"| App
    App -->|"Cargo Rate Calc"| Cargo["RajaOngkir / Komerce API\n(Fallback Volumetric Matrix)"]
```

## 2.2 Tech Stack & Alokasi Free Tier

| Lapisan | Teknologi | Spesifikasi & Peran |
| :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js 15+ (App Router, TypeScript `strict`) | Menjalankan SSR katalog dan Backend API Routes secara *serverless* di Vercel tanpa server BE terpisah. |
| **Styling & Ikon** | Tailwind CSS + `lucide-react` | Mempertahankan desain *Modern Clean Minimalism* dari prototipe Google AI Studio. |
| **Database & Storage** | Supabase (PostgreSQL 15+ & Storage) | Database relasional penuh dengan RLS, fungsi RPC transaksi atomik, dan penyimpanan media publik/privat. |
| **Autentikasi** | Supabase Auth (`@supabase/ssr`) | *Password hashing* Bcrypt dan manajemen sesi murni via **HttpOnly Cookies** (menggantikan `authStorage.ts`). |
| **Validasi Input** | Zod (`v3+`) | Validasi skema ketat (`.strict()`) pada seluruh payload API dan parameter kueri. |
| **Kriptografi** | Node.js `node:crypto` | Enkripsi PII **AES-256-GCM** dan validasi tanda tangan webhook **SHA-512** (`timingSafeEqual`). |
| **Payment Gateway** | Midtrans Snap API v2 (Sandbox) | Pembayaran simulasi (VA, QRIS, GoPay, Cicilan 0%) dilengkapi Payment Simulator untuk pengujian dosen. |
| **Rate Limiter** | Upstash Redis (`@upstash/ratelimit`) | Perlindungan *Brute Force*, *checkout flooding*, dan enumerasi kode pesanan pada `/api/track`. |

## 2.3 Pemetaan Rute Next.js App Router (Pengganti `App.tsx`)

| Rute App Router | Komponen Sumber (`legacy-ui/src/components/`) | Mode & Kontrol Akses |
| :--- | :--- | :--- |
| `/` | `LandingPage.tsx`, `SmartRecommendationsSection.tsx`, `ShopByRoomModal.tsx` | Server Component (Publik) |
| `/catalog` | `CatalogPage.tsx`, `SmartFilterModal.tsx`, `ProductCard.tsx`, `CompareDrawer.tsx`, `ProductDetailModal.tsx` | Server Component + URL `searchParams` (Publik) |
| `/products/[slug]` | `ProductDetailPage.tsx`, `ARViewerModal.tsx` (`dynamic ssr: false`) | Server Component (Publik + Verified Reviews) |
| `/moodboard` | `MoodboardCanvas.tsx` (`dynamic ssr: false`) | Client interaktif (Sync DB jika login) |
| `/blog/[slug]` | `BlogDetailsPage.tsx` | Server Component (Data `blog_posts`) |
| `/about` | `AboutUsPage.tsx` | Server Component (Publik) |
| `/wishlist` | `WishlistPage.tsx` (+ `WishlistModal.tsx` di navbar) | Protected / Sync `wishlists` |
| `/cart` | `CartPage.tsx` (+ `CheckoutModal.tsx` sebagai ringkasan) | Sync `cart_items` |
| `/checkout` | `CheckoutPage.tsx` | **Protected Route** (Auth + Midtrans Snap) |
| `/track` | `TrackOrderPage.tsx` | Publik terbatas (Rate Limit + Non-PII) |
| `/orders/[orderCode]` | `OrderTrackingPage.tsx` (+ `OrderTrackingModal.tsx` untuk preview cepat) | **Protected Route** (Pemilik sah via RLS) |
| `/account` | `MyAccountPage.tsx` (dipecah per tab) | **Protected Route** (Auth) |
| `/login`, `/register` | `LoginPage.tsx`, `RegisterPage.tsx` | Guest Only (Redirect ke `/account` jika sudah login) |
| `/admin/shipments`, `/admin/products`, `/admin/claims` | Komponen Dashboard Admin Baru | **Admin Only** (`profiles.role === 'admin'`) |

## 2.4 Struktur Direktori Target

```text
ruma-ecommerce/
├── AGENTS.md
├── docs/
│   ├── PRD_TRD.md
│   └── erd.md
├── legacy-ui/                         # Arsip sementara UI Vite (diabaikan oleh .gitignore & Vercel)
│   └── MIGRATION_MAP.md
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql
│   │   ├── 0002_rls_policies.sql
│   │   ├── 0003_atomic_checkout_rpc.sql
│   │   └── 0004_rooms_and_blog.sql
│   └── seed.sql
├── public/
│   └── images/                        # Aset teroptimasi (.webp < 300 KB)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── (shop)/
│   │   │   ├── page.tsx
│   │   │   ├── catalog/page.tsx
│   │   │   ├── products/[slug]/page.tsx
│   │   │   ├── moodboard/page.tsx
│   │   │   ├── blog/[slug]/page.tsx
│   │   │   ├── about/page.tsx
│   │   │   ├── wishlist/page.tsx
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── track/page.tsx
│   │   │   ├── orders/[orderCode]/page.tsx
│   │   │   ├── account/page.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (admin)/admin/
│   │   │   ├── layout.tsx
│   │   │   ├── shipments/page.tsx
│   │   │   ├── products/page.tsx
│   │   │   └── claims/page.tsx
│   │   └── api/
│   │       ├── rooms/route.ts
│   │       ├── recommendations/route.ts
│   │       ├── blog/route.ts
│   │       ├── blog/[slug]/route.ts
│   │       ├── addresses/route.ts
│   │       ├── addresses/[id]/route.ts
│   │       ├── shipping/calculate/route.ts
│   │       ├── checkout/route.ts
│   │       ├── webhooks/midtrans/route.ts
│   │       ├── track/route.ts
│   │       ├── orders/[orderCode]/route.ts
│   │       ├── reviews/route.ts
│   │       ├── claims/route.ts
│   │       └── admin/
│   │           ├── shipments/route.ts
│   │           ├── products/route.ts
│   │           └── claims/route.ts
│   ├── components/
│   │   ├── layout/                    # Navbar, Footer, BottomNav, Skeleton
│   │   ├── landing/                   # Pecahan section LandingPage.tsx
│   │   ├── catalog/                   # Catalog, ProductCard, SmartFilter, CompareDrawer, ShopByRoom
│   │   ├── product/                   # ProductDetail, ProductDetailModal, ARViewerModal
│   │   ├── moodboard/                 # MoodboardCanvas
│   │   ├── account/                   # Pecahan tab MyAccountPage, Login, Register, Wishlist
│   │   ├── checkout/                  # CartPage, CheckoutPage, CheckoutModal (Summary)
│   │   ├── tracking/                  # TrackOrderPage, OrderTrackingPage, OrderTrackingModal
│   │   └── admin/                     # ShipmentSimulator, ProductManager, ClaimReviewer
│   ├── lib/
│   │   ├── crypto.ts                  # AES-256-GCM
│   │   ├── midtrans.ts                # Snap Client + SHA-512 timingSafeEqual
│   │   ├── shipping.ts                # Kalkulator berat volumetrik & matriks kargo
│   │   ├── ratelimit.ts               # Upstash Redis limiter
│   │   ├── formatters.ts              # Migrasi dari legacy-ui/src/utils/formatters.ts
│   │   ├── validators/                # Skema Zod per endpoint
│   │   └── supabase/
│   │       ├── client.ts
│   │       ├── server.ts
│   │       └── admin.ts
│   ├── types/
│   │   └── database.ts
│   └── middleware.ts
└── next.config.ts
```

## 2.5 Kontrak API Lengkap

| Endpoint | Method | Akses & Rate Limit | Validasi & Perilaku Backend |
| :--- | :--- | :--- | :--- |
| `/api/rooms` | `GET` | Publik | Mengembalikan `rooms` aktif beserta `room_hotspots` dan ringkasan `products`/`product_variants`. |
| `/api/recommendations` | `GET` | Publik | Mengembalikan daftar produk rekomendasi berdasarkan query `roomType`, `maxLength`, atau kategori populer. |
| `/api/blog`, `/api/blog/[slug]` | `GET` | Publik | Mengembalikan daftar/detail `blog_posts` terbit beserta `related_product_ids`. |
| `/api/addresses`, `/api/addresses/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Customer (Auth) | Validasi Zod; enkripsi `phone` dan `address` dengan **AES-256-GCM** di server sebelum simpan; dekripsi hanya untuk `auth.uid()`. |
| `/api/shipping/calculate` | `POST` | Customer (Auth) | Input `{ destination_city_id, items: [{ variant_id, quantity }] }`. Server menghitung berat volumetrik dari `product_variants` dan mengembalikan tarif kargo (API RajaOngkir/Komerce atau *fallback* matriks kargo kota Tier-1/2). |
| `/api/checkout` | `POST` | Customer (Rate Limit: 5/menit) | Input `{ address_id, courier_service, items: [{ variant_id, quantity, include_assembly }] }`. **Mengabaikan segala field harga dari client.** Menghitung subtotal, jasa rakit, dan ongkir di server; memanggil RPC `create_order_atomic`; mengenkripsi *snapshot* alamat; meminta `snap_token` Midtrans Sandbox. |
| `/api/webhooks/midtrans` | `POST` | Server Midtrans | Verifikasi `SHA-512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)` memakai `crypto.timingSafeEqual`. Idempoten; memperbarui `payments` & `orders.status`; memanggil `restore_order_stock_atomic` jika `expire`/`cancel`/`deny`. |
| `/api/track` | `POST` | Publik (Rate Limit: 10/menit) | Input `{ order_code, email }`. Memverifikasi kecocokan email pemilik pesanan di server. **Hanya mengembalikan status, nomor resi, kota transit, dan `shipment_events` — DILARANG mengirim alamat rumah, nomor HP, atau nama penerima.** |
| `/api/orders/[orderCode]` | `GET` | Pemilik / Admin | Validasi kepemilikan via RLS; mendekripsi *snapshot* alamat untuk pemilik sah; mengembalikan `order_items`, `shipments`, `shipment_events`, dan tautan manual rakit. |
| `/api/reviews` | `POST` | Customer (Auth) | Memastikan `order_item_id` milik user dan `orders.status` adalah `delivered`/`completed`. Menyimpan rating (1–5), komentar, `room_size_tag`, dan URL media. |
| `/api/claims` | `POST`, `GET` | Customer (Auth) | Memastikan pesanan milik user; menyimpan pengajuan klaim dan menghasilkan *Signed URL* (300 detik) untuk bucket privat `warranty-evidence`. |
| `/api/admin/shipments` | `POST`, `PATCH` | Admin Only | Cek `profiles.role === 'admin'`. `POST` memecah item pesanan ke 1..N paket `shipments`. `PATCH` menambah baris `shipment_events` dan otomatis menyinkronkan `orders.status`. |
| `/api/admin/products`, `/api/admin/claims` | `GET`, `POST`, `PATCH` | Admin Only | CRUD produk/varian dan persetujuan/penolakan klaim garansi (termasuk akses Signed URL video *unboxing*). |

## 2.6 Logika Bisnis Kritis

### A. Kalkulasi Berat Volumetrik Kargo
```typescript
const actualWeightKg = variant.weight_gram / 1000;
const volumetricWeightKg = (variant.length_cm * variant.width_cm * variant.height_cm) / 4000;
const chargeableWeightKg = Math.ceil(Math.max(actualWeightKg, volumetricWeightKg)) * quantity;
```

### B. Transaksi Stok Atomik
Pemotongan stok dan pencatatan `orders`, `order_items`, serta `payments` awal wajib berjalan di dalam fungsi PostgreSQL RPC `create_order_atomic` menggunakan penguncian baris `SELECT ... FOR UPDATE` pada `product_variants` sehingga dua transaksi bersamaan tidak pernah membuat stok bernilai negatif.

### C. State Machine Pesanan & Pengiriman
* **`orders.status`:** `pending_payment` → `paid` → `processing` → `partially_shipped` → `shipped` → `delivered` → `completed`. Jalur batal/retur: `pending_payment` → `cancelled` (auto-restock) atau `delivered` → `refunded`.
* **`shipments.current_status`:** `packed` → `picked_up` → `in_transit` → `out_for_delivery` → `delivered`.

## 2.7 Arsitektur Keamanan & Kriptografi (*Defense-in-Depth*)

| Ancaman | Lapisan Pertahanan | Implementasi Teknis |
| :--- | :--- | :--- |
| **Brute Force & Enumerasi** | Edge & Auth | Bcrypt (Supabase Auth) + Upstash Rate Limit (`5 req/min` di `/api/auth/*` & `/api/checkout`; `10 req/min` di `/api/track`). |
| **XSS Token Theft** | Sesi | **HttpOnly, Secure, SameSite=Lax Cookies** via `@supabase/ssr`. File `authStorage.ts` (`localStorage`) dihapus total. |
| **Man-in-the-Middle** | Transport | Enkripsi wajib **TLS 1.3** (Vercel) + header `Strict-Transport-Security`. |
| **Kebocoran PII di DB** | Data at Rest | Enkripsi server-side **AES-256-GCM** dengan IV 12-byte acak baru per record (`ivHex:authTagHex:cipherHex`) pada kolom `*_encrypted`. |
| **Price Tampering** | Server Logic | Harga & biaya rakit mutlak dibaca dari PostgreSQL di `/api/checkout`; payload harga dari client ditolak oleh Zod `.strict()`. |
| **Fake Payment Webhook** | Integrasi Midtrans | Validasi **SHA-512** menggunakan `crypto.timingSafeEqual` + kunci rahasia server + cek idempotensi. |
| **IDOR (Akses Lintas Akun)** | Database & URL | **PostgreSQL RLS** aktif di seluruh tabel + UUIDv4 + kode order acak `RUMA-YYYY-XXXXXX` (`crypto.randomBytes`). |
| **Clickjacking & Injection** | HTTP Headers & ORM | `next.config.ts` memuat `Content-Security-Policy` (whitelist Midtrans Sandbox & Supabase), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`; seluruh kueri berparameter. |

## 2.8 Environment Variables, Storage & Optimasi Aset

### Environment Variables
* **Publik (`NEXT_PUBLIC_` — hanya 3 variabel ini yang diizinkan):**
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`.
* **Server Only (Dilarang keras memakai prefiks `NEXT_PUBLIC_`):**
  `SUPABASE_SERVICE_ROLE_KEY`, `MIDTRANS_SERVER_KEY`, `PII_ENCRYPTION_KEY` (64 karakter hex / 32-byte), `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RAJAONGKIR_API_KEY` (opsional, memiliki *fallback* matriks kargo).

### Supabase Storage Policies
* `product-media` & `review-media`: **Public Read**, penulisan terbatas pada role sah, batas ukuran 5 MB, whitelist MIME `image/jpeg`, `image/png`, `image/webp`.
* `warranty-evidence`: **Private Bucket**, batas ukuran 30 MB (`video/mp4`, `video/webm`), hanya dapat diakses melalui *Signed URL* berdurasi maksimal 300 detik.

### Optimasi Aset Prototipe
* `chair-transparant.png` (6,7 MB), `banner-wood-chair.png` (711 KB), `banner-gaming-chair.png` (565 KB), dan `auth_ruma_interior_1796200692222.jpg` (720 KB) wajib dikonversi/dikompresi ke `.webp` (< 300 KB) dan dilayani melalui `next/image` agar *LCP* di bawah 2,5 detik.

## 2.9 Strategi Uji Coba & Evaluasi Dosen
Menyediakan dua akun demo (`customer@ruma.test` dan `admin@ruma.test`) serta tautan langsung menuju **Midtrans Sandbox Payment Simulator** di halaman checkout/panduan demo agar penguji dapat menuntaskan siklus lengkap (Filter Dimensi → Shop by Room → Checkout Midtrans → Admin Simulator Multi-Paket → Lacak Resi → Ulasan Terverifikasi) dalam waktu kurang dari 3 menit.