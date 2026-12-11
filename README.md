<div align="center">

<img src="src/app/apple-icon.png" alt="Logo RUMA" width="88" height="88" />

<h1>Ruma. — E-Commerce Furnitur Multifungsi &amp; Dekorasi Ruang</h1>

<p>
  Platform belanja daring bergaya <strong>Japandi Warm Organic</strong> yang menghadirkan furnitur berkualitas wajar dengan harga terjangkau — menjangkau penghuni kamar kos, apartemen studio, pasangan muda perkotaan, hingga keluarga di kabupaten dan desa yang sedang membangun atau merenovasi rumah.
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5-1A241E?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19.3" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Midtrans-Sandbox-DB9558?style=flat-square" alt="Midtrans Sandbox" />
</p>

<p>
  <a href="#tentang-ruma">Tentang RUMA</a> •
  <a href="#tujuan-aplikasi">Tujuan</a> •
  <a href="#apa-saja-yang-bisa-dilakukan-di-aplikasi">Fitur Utama</a> •
  <a href="#cara-penggunaan-aplikasi">Panduan Pakai</a> •
  <a href="#akses-aplikasi--panduan-pembayaran-midtrans-sandbox">Simulasi Bayar</a> •
  <a href="#tentang-pemrakarsa">Pemrakarsa</a>
</p>

</div>

---

## Tentang RUMA

**RUMA** (`Ruma.`) adalah platform perdagangan elektronik (*e-commerce*) berbasis web yang berfokus pada penyediaan furnitur multifungsi, hemat ruang (*space-saving*), dan dekorasi rumah bergaya **Japandi Warm Organic**. Kebutuhan masyarakat terhadap furnitur bersifat berkelanjutan seiring pembangunan dan renovasi rumah di perkotaan maupun di kabupaten dan desa — RUMA hadir untuk memberikan pengalaman belanja furnitur daring dengan **harga terjangkau, kualitas wajar yang konsisten, pengiriman kargo hingga luar kota/desa, serta jaminan garansi setara toko fisik**.

> [!NOTE]
> **Konteks Akademik — Tugas Mata Kuliah E-Commerce (`TRPL-7D`)**  
> Proyek ini menyimulasikan ekosistem bisnis belanja daring secara menyeluruh (*end-to-end*): mulai dari penemuan produk berbasis ukuran ruangan, perencanaan denah interaktif, simulasi cicilan 0% dan pembayaran digital, pengiriman kargo multi-paket hingga kabupaten/desa, hingga layanan purna jual dan pengelolaan toko oleh admin.

---

## Tujuan Aplikasi

| No. | Tantangan Belanja Furnitur | Solusi yang Dihadirkan RUMA |
| :---: | :--- | :--- |
| **1** | **Risiko salah ukuran furnitur** | Pencarian dan filter berbasis dimensi nyata (`Panjang × Lebar × Tinggi` dalam cm) agar meja, kursi, sofa, maupun rak benar-benar muat di ruangan. |
| **2** | **Keterbatasan luas & efisiensi ruang** | Katalog furnitur lipat, modular, dan 2-in-1 (seperti *sofa bed* dan meja lipat dinding) dengan harga terjangkau dan kualitas wajar untuk hunian kompak, rumah baru, maupun kamar kos. |
| **3** | **Sulit membayangkan tata letak** | Inspirasi ruangan siap pakai (*Shop by Room* — beli satuan atau paket set) serta kanvas perencanaan denah interaktif (*Studio Moodboard 2D*). |
| **4** | **Ongkir kargo & perakitan rumit** | Kalkulasi ongkos kirim kargo yang transparan hingga luar kota/kabupaten/desa serta pilihan layanan **Jasa Perakitan di Tempat**. |
| **5** | **Kepercayaan & purna jual online** | Cicilan 0% & pembayaran digital aman, pelacakan status pengiriman per paket, ulasan pembeli terverifikasi, dan klaim garansi berbasis video setara toko fisik. |

---

## Apa Saja yang Bisa Dilakukan di Aplikasi?

### 1. Fitur untuk Pelanggan (Pembeli)

#### Eksplorasi & Perencanaan Ruang
* **Jelajah Katalog & Filter Dimensi Pintar (`/catalog`):** Cari produk berdasarkan kategori, jenis ruangan (*Bedroom*, *Living Room*, *Work & Dining*), rentang harga, serta batas maksimal ukuran **Panjang, Lebar, dan Tinggi (cm)**.
* **Detail Produk, Varian & AR Preview (`/products/[slug]`):** Pilih variasi warna kain/kayu dan material dengan pembaruan harga, ketersediaan stok, rincian dimensi fisik secara langsung, serta pratinjau dimensi di ruangan nyata (**Lihat di Ruanganmu**).
* **Shop by Room Interaktif (Satuan & Paket Set):** Lihat foto ruangan yang sudah ditata, klik nomor pin (*hotspot*) pada tiap furnitur untuk melihat detail harga dan ukuran, atau beli seluruh **paket set** satu ruangan sekaligus.
* **Studio Moodboard 2D (`/moodboard`):**
  * Atur ukuran panjang dan lebar ruangan secara bebas atau pilih preset ruangan (seperti *Kamar Kos 3×3 m* atau *Studio 4×5 m*).
  * Ubah bentuk denah ruangan (**Persegi Panjang** maupun **Bentuk L** untuk ruangan dengan sudut kamar mandi/balkon) serta geser garis dinding langsung di kanvas.
  * Masukkan koleksi furnitur ke kanvas, putar posisi, sesuaikan tata letak, dan gunakan **Mode Layar Penuh Miring (Landscape)** saat diakses melalui ponsel.
* **Perbandingan Produk (*Compare*) & Wishlist (`/wishlist`):** Simpan produk favorit ke daftar keinginan dan bandingkan spesifikasi ukuran, material, serta harga 2–3 produk secara berdampingan.

#### Keranjang, Pengiriman & Transaksi
* **Keranjang Belanja, Jasa Perakitan & Cicilan 0% (`/cart`):** Atur jumlah barang, centang opsi tambahan **Jasa Perakitan**, serta cek simulasi cicilan ringan **0% (tenor 3, 6, dan 12 bulan)**.
* **Buku Alamat & Checkout Terpadu (`/account`, `/checkout`):** Simpan beberapa alamat pengiriman terenkripsi (menjangkau kota hingga kabupaten/desa), hitung ongkos kirim kargo otomatis (berat aktual vs. volumetrik), dan selesaikan pembayaran melalui pop-up pembayaran digital Midtrans Snap.
* **Pelacakan Multi-Paket & Lacak Cepat (`/track`, `/orders/[orderCode]`):** Pantau perjalanan pesanan secara bertahap (*Dikemas → Dijemput Kurir → Dalam Transit → Diantar → Tiba*), baik melalui halaman detail pesanan maupun halaman publik **Lacak Pesanan** menggunakan kode pesanan dan email.

#### Layanan Purna Jual & Jurnal
* **Panduan Rakit, Ulasan Terverifikasi & Klaim Garansi Video:**
  * Akses panduan perakitan digital setelah pesanan tiba.
  * Berikan ulasan terverifikasi lengkap dengan label ukuran ruangan pembeli dan foto untuk membangun kepercayaan sesama pembeli.
  * Ajukan klaim garansi dengan mengunggah video bukti *unboxing* secara aman apabila terjadi kendala pengiriman.
* **Jurnal & Inspirasi Ruang (`/blog`):** Baca artikel edukatif seputar cara memilih, merawat, dan menata furnitur yang terhubung langsung dengan produk terkait untuk dibeli.

---

### 2. Fitur untuk Admin (Pengelola Toko)

| Modul Pengelolaan | Rute | Kemampuan Utama |
| :--- | :--- | :--- |
| **Produk & Varian SKU** | `/admin/products` | Menambah produk baru, mengubah harga, memperbarui stok tiap varian warna/material, dan mengatur biaya jasa perakitan. |
| **Shop by Room** | `/admin/rooms` | Menambahkan foto inspirasi ruangan baru serta menempatkan dan menggeser titik pin produk secara visual di atas foto ruangan. |
| **Pengiriman & Simulator Kurir** | `/admin/shipments` | Memecah satu pesanan pelanggan menjadi beberapa paket pengiriman (*split shipment*) dan memperbarui tahapan status pengiriman secara langsung. |
| **Kode Promo & Voucher** | `/admin/promos` | Membuat, mengatur batas pemakaian, dan mengaktifkan atau menonaktifkan kode promo (termasuk voucher pengguna baru seperti `RUMA25`). |
| **Klaim Garansi** | `/admin/claims` | Memeriksa video bukti keluhan pelanggan melalui tautan aman dan memperbarui status persetujuan klaim garansi. |
| **Jurnal & Blog** | `/admin/blog` | Membuat, menyunting, menerbitkan, atau menghapus artikel inspirasi tata ruang. |

---

## Cara Penggunaan Aplikasi

### A. Panduan Belanja (Alur Pembeli)

1. **Jelajahi Produk:** Buka **Beranda** (`/`) atau **Katalog** (`/catalog`), lalu gunakan **Filter Dimensi** untuk mencari furnitur sesuai ukuran ruangan. Anda juga dapat membuka **Shop by Room** atau **Moodboard** (`/moodboard`) untuk merancang tata letak lebih dulu.
2. **Pilih Varian & Masukkan Keranjang:** Buka detail produk yang diinginkan, pilih varian warna/material, lalu klik **Tambah ke Keranjang** (atau klik **Beli Seluruh Paket** pada *Shop by Room*).
3. **Atur Keranjang & Jasa Rakit:** Buka halaman **Keranjang** (`/cart`), sesuaikan jumlah barang, centang **Jasa Perakitan** bila diperlukan, dan cek simulasi cicilan 0% sebelum menekan **Checkout**.
4. **Masuk Akun & Isi Alamat:** Masuk pada halaman **Login** (`/login`) atau buat akun baru di **Daftar** (`/register`), pilih atau tambahkan alamat tujuan pengiriman, lalu pilih layanan kurir kargo.
5. **Selesaikan Pembayaran:** Pada halaman **Checkout** (`/checkout`), klik **Bayar Sekarang** untuk membuka jendela pembayaran digital dan selesaikan transaksi sesuai metode yang dipilih.
6. **Pantau Pengiriman & Purna Jual:** Cek status pesanan secara berkala di **Akun Saya → Riwayat Pesanan** (`/account`) atau melalui **Lacak Pesanan** (`/track`). Setelah paket berstatus **Tiba (`delivered`)**, Anda dapat menulis ulasan terverifikasi atau mengajukan klaim garansi bila ditemukan kendala.

### B. Panduan Pengelolaan Toko (Alur Admin)

1. **Masuk ke Panel Admin:** Login menggunakan akun dengan hak akses **Admin**, lalu buka halaman **`/admin`**.
2. **Kelola Konten & Katalog:** Gunakan menu **Produk**, **Shop by Room**, dan **Blog & Jurnal** untuk menambah atau memperbarui katalog, pin ruangan, maupun artikel.
3. **Proses Pesanan Masuk:** Setelah pelanggan menyelesaikan pembayaran, buka menu **Pengiriman** (`/admin/shipments`) untuk membuat nomor resi (dapat dipecah ke beberapa paket jika barang berukuran besar) dan perbarui status pengiriman secara bertahap hingga paket diterima pelanggan.
4. **Tindak Lanjuti Garansi:** Buka menu **Klaim Garansi** (`/admin/claims`) untuk meninjau video bukti dari pelanggan dan memberikan keputusan persetujuan klaim.

---

## Akses Aplikasi & Panduan Pembayaran (Midtrans Sandbox)

> [!IMPORTANT]
> **Lingkungan Simulasi Pengujian**  
> Aplikasi **RUMA** menggunakan **Midtrans Sandbox** sebagai gerbang pembayaran daring. Seluruh transaksi bersifat simulasi pengujian sehingga **tidak memotong saldo bank, dompet digital, maupun limit kartu kredit sungguhan**.

### 1. Akun Akses Pengujian

Penguji atau dosen penilai dapat mendaftarkan akun baru melalui halaman **`/register`**, atau langsung menggunakan fitur **1-Click Demo Autofill** yang tersedia di halaman **`/login`**:

| Peran | Email | Kata Sandi | Akses Utama |
| :--- | :--- | :--- | :--- |
| **Pelanggan (Pembeli)** | `customer@ruma.test` | `RumaDemo#2026` | Wishlist, Moodboard, Buku Alamat, Checkout, Lacak Pesanan, Ulasan & Klaim Garansi |
| **Pengelola (Admin)** | `admin@ruma.test` | `RumaDemo#2026` | Panel `/admin` (Produk, Ruangan, Split Paket & Simulator Kurir, Klaim Garansi, Blog) |

### 2. Kanal & Langkah Simulasi Pembayaran

| Metode Pembayaran | Kanal Tersedia di Midtrans Snap | Cara Menyimulasikan Pelunasan |
| :--- | :--- | :--- |
| **Virtual Account** | BCA, Mandiri, BNI, BRI, Permata | Salin nomor VA yang muncul di pop-up Snap, lalu bayar melalui **Midtrans Sandbox Payment Simulator**. |
| **QRIS & E-Wallet** | GoPay, ShopeePay | Salin kode pembayaran / QR dari pop-up Snap, lalu selesaikan lewat **Midtrans Sandbox Payment Simulator**. |
| **Kartu Kredit & Cicilan 0%** | Tenor **3, 6, dan 12 Bulan** *(min. Rp 500.000)* | Masukkan detail kartu uji Midtrans langsung di pop-up Snap beserta kode OTP simulasi. |

1. Pada halaman **Checkout**, pastikan alamat pengiriman dan kurir kargo sudah dipilih, lalu tekan tombol **Bayar Sekarang**.
2. Jendela **Midtrans Snap** akan muncul; pilih salah satu metode pembayaran hingga tampil **Nomor Virtual Account**, **Kode QR**, atau formulir **Kartu Kredit**.
3. Selesaikan simulasi pembayaran menggunakan data uji di bawah ini, lalu tutup pop-up pembayaran. Status pesanan pada **Akun Saya → Riwayat Pesanan** akan otomatis berubah menjadi **Dibayar (`paid`)** dan siap diproses di Panel Admin.

> [!TIP]
> **Data Uji Resmi Midtrans Sandbox & Promo**
> * **Payment Simulator (VA / QRIS):** [`simulator.sandbox.midtrans.com`](https://simulator.sandbox.midtrans.com/)
> * **Kartu Kredit / Cicilan 0%:** `4811 1111 1111 1114` · **Exp:** `12/30` · **CVV:** `123` · **OTP:** `112233` *(tenor 3/6/12 bulan, min. transaksi Rp 500.000)*
> * **Kode Promo Uji:** `RUMA25` *(diskon 25% khusus pesanan pertama akun baru di Keranjang / Checkout)*

---

<details>
<summary><strong>Dokumentasi Teknis & Panduan Menjalankan Secara Lokal (Klik untuk Membuka)</strong></summary>

<br />

Bagi penguji yang ingin meninjau spesifikasi sistem atau menjalankan proyek ini di lingkungan lokal:

* **Dokumen Referensi:**
  * [`docs/DEMO_GUIDE.md`](docs/DEMO_GUIDE.md) — Skenario demonstrasi *end-to-end* terstruktur (< 5 menit) beserta langkah audit keamanan.
  * [`docs/PRD_TRD.md`](docs/PRD_TRD.md) — Spesifikasi produk, formula berat kargo volumetrik, dan ketentuan keamanan aplikasi.
  * [`docs/erd.md`](docs/erd.md) — Skema basis data PostgreSQL, kebijakan *Row Level Security* (RLS), dan fungsi atomik.
* **Ringkasan Menjalankan Lokal:**
  1. Pasang dependensi dengan `npm install`.
  2. Salin `.env.example` menjadi `.env.local` dan lengkapi kunci Supabase, `PII_ENCRYPTION_KEY`, Upstash Redis, serta Midtrans Sandbox.
  3. Terapkan berkas SQL di `supabase/migrations/` (`0001` sampai `0009`) serta `supabase/seed.sql` pada **Supabase SQL Editor**.
  4. Jalankan server lokal dengan `npm run dev`.
* **Skrip Verifikasi (`package.json`):**
  * `npm run typecheck` · `npm run lint` · `npm run build`
  * `npm run test:crypto` · `npm run test:checkout` · `npm run test:tracking` · `npm run test:aftersales` · `npm run test:security`

</details>

---

## Tentang Pemrakarsa

<div align="center">

<h3>Muhammad Arriza Risky</h3>
<p><strong>Founder &amp; Creator — RUMA</strong></p>

<p>
  <strong>NIM:</strong> 2305181056 &nbsp;·&nbsp; <strong>Kelas:</strong> TRPL-7D &nbsp;·&nbsp; <strong>Mata Kuliah:</strong> E-Commerce
</p>

<p>
  Pemrakarsa konsep bisnis, arah produk, dan pengalaman belanja <strong>RUMA</strong> — lahir dari gagasan untuk membantu penghuni hunian kompak maupun keluarga yang sedang membangun dan merenovasi rumah di kota hingga kabupaten dan desa mendapatkan furnitur berkualitas wajar dengan harga terjangkau.
</p>

<p>
  <a href="https://github.com/arrizarisky">
    <img src="https://img.shields.io/badge/GitHub-@arrizarisky-1A241E?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Muhammad Arriza Risky" />
  </a>
</p>

<br />

<sub>Dibuat dengan penuh dedikasi untuk Tugas Mata Kuliah E-Commerce · <strong>Ruma.</strong></sub>

</div>
