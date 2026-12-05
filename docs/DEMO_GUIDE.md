# Panduan Demo Presentasi End-to-End — RUMA E-Commerce

Dokumen ini dirancang sebagai panduan demonstrasi terstruktur (< 5 menit) untuk menguji seluruh fitur fungsional dan kontrol keamanan **RUMA E-Commerce** pada lingkungan lokal maupun deployment **Vercel**.

---

## 1. Kredensial Akun Demo

Halaman `/login` menyediakan tombol pengisian otomatis (*1-Click Demo Autofill*) untuk kedua akun berikut:

| Peran | Email | Kata Sandi | Akses Utama |
| :--- | :--- | :--- | :--- |
| **Pelanggan Demo** | `customer@ruma.test` | `RumaDemo#2026` | Wishlist, Moodboard, Buku Alamat Terenkripsi, Checkout, Lacak Pesanan, Verified Review, Klaim Garansi |
| **Admin Demo** | `admin@ruma.test` | `RumaDemo#2026` | `/admin/shipments` (Split Paket & Simulator Kurir), `/admin/products` (Katalog & SKU), `/admin/claims` (Review Bukti Video) |

> **Catatan Payment Simulator Midtrans:**  
> Pada halaman `/checkout` terdapat kartu **Mode Pengujian Midtrans Sandbox** berisi tautan langsung ke [simulator.sandbox.midtrans.com](https://simulator.sandbox.midtrans.com/) serta nomor kartu kredit uji Sandbox (`4811 1111 1111 1114`, Exp `12/30`, CVV `123`, OTP `112233`).

---

## 2. Skenario Demo End-to-End (5 Langkah)

### Langkah 1 — Eksplorasi Ruang Kompak (`/`, `/catalog`, `/moodboard`)
1. Buka `/` dan klik salah satu ruangan pada seksi **Shop by Room** (misal: *Apartemen Studio 21 m²*). Klik pin *hotspot* produk untuk melihat dimensi & harga instan.
2. Masuk ke `/catalog` dan buka **Smart Dimension Filter**: isi batas maksimal panjang (misal `100 cm`) dan verifikasi katalog menyaring furnitur secara *real-time* melalui query berindeks `product_variants`.
3. Pilih 2 produk ke **Compare Drawer** untuk membandingkan dimensi, material, berat, dan harga.
4. Buka detail produk `/products/[slug]`, klik **Lihat di Ruanganmu (AR)** untuk pratinjau ukuran, lalu kunjungi `/moodboard` untuk menata item pada kanvas dan menyimpannya ke PostgreSQL.

### Langkah 2 — Alamat Terenkripsi, Kargo Volumetrik & Checkout Midtrans (`/account`, `/cart`, `/checkout`)
1. Masuk sebagai **Pelanggan Demo** (`customer@ruma.test`) di `/login`.
2. Di `/account` tab **Buku Alamat**, tambahkan alamat pengiriman baru (data nomor telepon dan alamat lengkap otomatis dienkripsi **AES-256-GCM** di server sebelum disimpan).
3. Tambahkan minimal 2 produk ke keranjang (`/cart`), centang opsi **Tambah Jasa Perakitan** pada salah satu item, lalu lanjut ke `/checkout`.
4. Pilih kurir kargo (server menghitung berat tertagih tertinggi antara berat aktual dan volumetrik `(P × L × T) / 4000`), klik **Bayar Sekarang**, dan selesaikan simulasi pembayaran di pop-up **Midtrans Snap Sandbox** (atau gunakan [simulator.sandbox.midtrans.com](https://simulator.sandbox.midtrans.com/) / `npm run webhook:simulate` untuk pengujian lokal tanpa tunnel).
5. Catat kode pesanan yang terbentuk (format acak non-sekuensial `RUMA-YYYY-XXXXXX`), dan pastikan status pesanan berubah menjadi `paid`.

### Langkah 3 — Admin Split Multi-Paket & Simulator Kurir 1-Klik (`/admin/shipments`)
1. Keluar dari akun pelanggan, lalu masuk sebagai **Admin Demo** (`admin@ruma.test`) dan buka `/admin/shipments`.
2. Pilih pesanan `paid` yang baru dibuat, pecah item menjadi **2 paket pengiriman terpisah** (misal: *Koli 1 — Paket Utama* dan *Koli 2 — Aksesori*), masing-masing dengan kurir dan nomor resi berbeda. Perhatikan status order induk berubah otomatis menjadi `processing` / `partially_shipped`.
3. Klik tombol simulator kurir 1-klik untuk memajukan tahapan pengiriman (`packed` → `picked_up` → `in_transit` → `out_for_delivery` → `delivered`).
4. Uji pelacakan publik di `/track` dengan memasukkan `order_code` + `customer@ruma.test` (respons bebas PII), lalu bandingkan dengan tampilan detail terautentikasi `/orders/[orderCode]` milik pembeli yang menampilkan kronologi lengkap per paket dan tautan panduan rakit digital.

### Langkah 4 — Verified Review & Klaim Garansi Video Privat (`/orders/[orderCode]`, `/admin/claims`)
1. Kembali masuk sebagai `customer@ruma.test`, buka `/orders/[orderCode]` yang sudah berstatus `delivered`.
2. Kirim **Verified Review** lengkap dengan rating, tag ukuran ruang (`Kos 3x3m`), dan lampiran foto (`.jpg`/`.png`/`.webp` divalidasi *magic bytes* ke bucket `review-media`). Verifikasi badge ulasan terverifikasi muncul di `/products/[slug]`.
3. Di `/account` tab **Klaim Garansi**, ajukan klaim baru untuk pesanan tersebut dengan mengunggah berkas video `.mp4`/`.webm` (< 30 MB). Video disimpan pada bucket **privat** `warranty-evidence`.
4. Masuk kembali sebagai `admin@ruma.test` → buka `/admin/claims` → klik tombol putar video bukti garansi (URL diproduksi secara dinamis melalui `/api/claims/[id]/evidence` sebagai **Signed URL berdurasi 300 detik**) dan ubah status klaim menjadi `approved`.

### Langkah 5 — Bukti Audit Keamanan & Inspeksi Database
Untuk membuktikan kepatuhan *Defense-in-Depth* di hadapan penguji:

1. **Verifikasi Enkripsi PII di Database (Supabase SQL Editor):**
   ```sql
   SELECT
     label,
     recipient_name,
     phone_encrypted,
     address_encrypted
   FROM public.user_addresses
   ORDER BY created_at DESC
   LIMIT 5;
   ```
   Kolom `phone_encrypted` dan `address_encrypted` akan tampil dalam format ciphertext `ivHex:authTagHex:cipherHex` (bukan plaintext).

2. **Verifikasi Anti-Price Tampering (`POST /api/checkout`):**
   Skema Zod v4 `checkoutBodySchema` memakai `z.strictObject()`, sehingga pengiriman field manipulatif seperti `"price": 1` atau `"grand_total": 100` otomatis ditolak dengan HTTP `400`, dan perhitungan nominal mutlak diambil dari PostgreSQL.

3. **Verifikasi Signature Webhook Palsu (`POST /api/webhooks/midtrans`):**
   ```powershell
   npm run webhook:simulate -- --order RUMA-2026-XXXXXX --amount 1250000 --bad-signature
   ```
   Endpoint mengembalikan **HTTP `403 Forbidden`** karena verifikasi `SHA-512` via `crypto.timingSafeEqual` gagal.

4. **Verifikasi Suite Otomatis Fase 0–5:**
   ```powershell
   npm run test:crypto
   npm run test:checkout
   npm run test:tracking
   npm run test:aftersales
   npm run test:security
   ```
