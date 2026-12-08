-- ============================================================================
-- RUMA E-Commerce — Seed Data (Generated from legacy-ui/src/data/*.ts)
-- Jalankan setelah seluruh migrasi 0001..0005 selesai.
-- ============================================================================
BEGIN;

-- 1. CATEGORIES
INSERT INTO public.categories (name, slug, room_type) VALUES ('Meja', 'meja', 'Office') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;
INSERT INTO public.categories (name, slug, room_type) VALUES ('Sofa & Duduk', 'sofa-duduk', 'Living Room') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;
INSERT INTO public.categories (name, slug, room_type) VALUES ('Tempat Tidur', 'tempat-tidur', 'Bedroom') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;
INSERT INTO public.categories (name, slug, room_type) VALUES ('Multifungsi', 'multifungsi', 'Kitchen') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;
INSERT INTO public.categories (name, slug, room_type) VALUES ('Penyimpanan', 'penyimpanan', 'Bedroom') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;
INSERT INTO public.categories (name, slug, room_type) VALUES ('Kursi', 'kursi', 'Living Room') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;
INSERT INTO public.categories (name, slug, room_type) VALUES ('Lampu & Dekorasi', 'lampu-dekorasi', 'Lighting') ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;

-- 2. PRODUCTS
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'meja'),
  'Meja Lipat Dinding Kompak "NookDesk 3-in-1"',
  'meja-lipat-dinding-kompak-nookdesk-3-in-1',
  'Meja kerja lipat gantung dinding dengan rak penyimpanan tersembunyi & papan tulis magnetik',
  'Solusi ruang kerja minimalis untuk kamar kos dan apartemen studio. Ketika dibuka, menjadi meja kerja kokoh seluas 85x50 cm dengan lubang kabel rapi. Ketika dilipat kembali ke dinding, hanya menjorok 15 cm dari dinding dan berfungsi sebagai kabinet organizer atau papan memo.',
  899000,
  1250000,
  'Office',
  true,
  true,
  true,
  85000,
  'https://ruangkompak.id/manuals/RK-01-NookDesk-Manual.pdf',
  NULL,
  ARRAY['Hemat ruang 90% saat dilipat rapat ke dinding', 'Gas-spring hidrolik buka-tutup halus (soft-close)', 'Kapasitas rak dalam muat laptop 16 inch & buku', 'Sudah termasuk fischer & sekrup dinding beton']::text[],
  ARRAY['Plywood Grade E0 Lapisan HPL Anti Gores', 'Engsel Gas Spring Jerman 100N', 'Rangka Baja Galvanis']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80","caption":"Foto Studio: Meja terbuka dengan permukaan luas dan struktur kokoh"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80","caption":"Foto Ruangan: Dipasang di studio apartemen 18m² Jakarta Selatan"},{"type":"detail","url":"https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80","caption":"Detail: Mekanisme gas-spring hidrolik halus dan kabel organizer"}]'::jsonb,
  '{"length":85,"width":15,"height":60,"description":"Saat terlipat di dinding"}'::jsonb,
  45,
  'Sedang (30-45 mnt)',
  '[{"step":1,"title":"Tandai Titik Bor","instruction":"Gunakan kertas mal template yang disertakan pada dinding setinggi 75 cm dari lantai."},{"step":2,"title":"Bor 4 Lubang Dinding","instruction":"Gunakan mata bor beton 8mm dan pasang fischer nilon Fischer UX 8x50."},{"step":3,"title":"Kunci Bracket Baja","instruction":"Kencangkan 4 baut bracket penahan beban ke dinding dengan obeng atau bor."},{"step":4,"title":"Gantung Bodi Meja & Tes Gas Spring","instruction":"Kaitkan bodi meja pada bracket dan uji mekanisme buka-tutup soft-close."}]'::jsonb,
  true,
  true,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'sofa-duduk'),
  'Sofa Bed Minimalis "Senja 2-Seater to Daybed"',
  'sofa-bed-minimalis-senja-2-seater-to-daybed',
  'Sofa 2-seater santai yang bertransformasi menjadi kasur tidur nyaman dalam 3 detik',
  'Didesain khusus untuk ruang tamu apartemen yang sering kedatangan tamu atau keluarga menginap. Rangka kayu solid mahoni oven anti rayap dengan bantalan High Resilience Foam berbalut kain woven linen breathable yang sejuk untuk iklim tropis.',
  2150000,
  2890000,
  'Living Room',
  true,
  true,
  true,
  65000,
  'https://ruangkompak.id/manuals/RK-02-Senja-SofaBed.pdf',
  NULL,
  ARRAY['Mekanisme klik-klak 3 posisi: Duduk Tegak, Santai Recline, dan Flat Bed', 'Cover dudukan bisa dilepas dan dicuci mesin cuci (zippered)', 'Termasuk 2 bantal guling pinggang ergonomis senada', 'Kaki kayu solid dengan pelindung lantai silikon']::text[],
  ARRAY['Kayu Mahoni Oven Teruji Kekuatan', 'Kain Linen Woven Tahan Noda', 'High-Density Orthopedic Foam D28']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Posisi sofa 2-seater ramping"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1000&q=80","caption":"Di apartemen 1-Bedroom: Menjadi tempat santai nonton TV & tidur rebahan"},{"type":"detail","url":"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80","caption":"Busa kenyal density 28 dan jahitan piping kuat"}]'::jsonb,
  '{"length":140,"width":195,"height":42,"description":"Saat direbahkan menjadi tempat tidur"}'::jsonb,
  220,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Buka Kotak & Keluarkan Bodi","instruction":"Buka zipper bawah sofa untuk mengambil 4 kaki kayu solid dan baut hardware."},{"step":2,"title":"Pasang 4 Kaki Kayu","instruction":"Putar kaki searah jarum jam ke lubang berulir besi sampai kencang."},{"step":3,"title":"Pasang Sandaran Lengan","instruction":"Selipkan bracket slot sandaran samping hingga berbunyi \"klik\"."}]'::jsonb,
  true,
  true,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'tempat-tidur'),
  'Ranjang Hidrolik "Modula LiftBed Storage (120x200)"',
  'ranjang-hidrolik-modula-liftbed-storage-120x200',
  'Ranjang single luas dengan ruang bagasi hidrolik bawah kasur setara 2 lemari pakaian',
  'Maksimalkan ruang tidur yang terbatas dengan ranjang angkat hidrolik pneumatik. Bagian bawah matras membuka dengan mudah tanpa tenaga berat berkat piston hidrolik 600N, memberikan ruang simpan rahasia untuk koper, sprei cadangan, box pakaian musiman, dan sepatu.',
  3450000,
  4200000,
  'Bedroom',
  true,
  true,
  true,
  120000,
  'https://ruangkompak.id/manuals/RK-03-Modula-LiftBed.pdf',
  NULL,
  ARRAY['Kapasitas ruang simpan 840 Liter di bawah kasur', 'Sistem hidrolik safety-lock mencegah jatuh tiba-tiba', 'Headboard dilengkapi rak tersembunyi untuk taruh HP & kacamata', 'Dilengkapi kain alas debu anti-lembap di dasar ranjang']::text[],
  ARRAY['Solid Engineered Wood CARB P2', 'Heavy Duty Gas-Piston 600N Heavy Lift', 'Headboard Busa Dilapis Kain Katun']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Tampak samping dengan headboard berpenyimpanan"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1000&q=80","caption":"Lifestyle Shot: Dipasang di kamar tidur apartemen tipe studio"}]'::jsonb,
  '{"length":200,"width":120,"height":35,"description":"Dimensi kompartemen simpan bawah kasur (Kapasitas 840 Liter)"}'::jsonb,
  300,
  'Perlu Bantuan (60 mnt)',
  '[{"step":1,"title":"Rakit Kotak Rangka Bawah","instruction":"Satukan panel samping dan tengah dengan minifix dan kayu dowel."},{"step":2,"title":"Pasang Headboard","instruction":"Kencangkan baut penghubung headboard ke kotak dasar."},{"step":3,"title":"Pasang Piston Hidrolik 600N","instruction":"Baut mekanisme hidrolik di sisi kiri dan kanan rangka ranjang."},{"step":4,"title":"Pasang Rangka Besi Penyangga Matras","instruction":"Kaitkan rangka slat besi ke lengan hidrolik dan kunci pin pengaman."}]'::jsonb,
  true,
  true,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'multifungsi'),
  'Meja Makan & Kerja Transformasi "Kinetik Drop-Leaf Table"',
  'meja-makan-kerja-transformasi-kinetik-drop-leaf-table',
  'Meja lipat fleksibel: Konsol ramping 25 cm -> Meja kerja 2 orang -> Meja makan 6 orang',
  'Meja ajaib dengan dua sayap lipat mandiri dan 4 laci penyimpanan perlengkapan makan atau alat kantor di bagian tengah. Dilengkapi roda tersembunyi dengan pengunci (caster wheels) sehingga mudah digeser dari dapur ke ruang kerja.',
  1380000,
  1750000,
  'Kitchen',
  true,
  true,
  true,
  75000,
  'https://ruangkompak.id/manuals/RK-04-Kinetik-DropLeaf.pdf',
  NULL,
  ARRAY['3 Mode: Ramping (25cm), Meja Kerja (85cm), Meja Makan Penuh (150cm)', '4 Laci penyimpanan tengah muat cutlery, taplak, dan buku catatan', 'Tahan air dan tumpahan kuah panas hingga 100°C', 'Kaki penyangga sayap stabil tidak goyang saat makan']::text[],
  ARRAY['Solid Engineered Wood Lapisan Melamine Tahan Panas & Air', 'Engsel Stainless Steel 304', 'Roda Karet dengan Safety Lock']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Terbuka penuh sebagai meja makan"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1000&q=80","caption":"Di area pantry apartemen studio: Berdiri ramping di samping kulkas"}]'::jsonb,
  '{"length":30,"width":80,"height":75,"description":"Saat kedua sayap dilipat (menjadi meja konsol ramping)"}'::jsonb,
  80,
  'Sedang (30-45 mnt)',
  '[{"step":1,"title":"Rakit Kolom Tengah & Laci","instruction":"Susun bodi laci tengah dengan sekrup penghubung."},{"step":2,"title":"Pasang 6 Roda Kastor","instruction":"Baut roda penahan pada bagian dasar kolom dan kaki penopang sayap."},{"step":3,"title":"Pasang Engsel Sayap Kiri dan Kanan","instruction":"Kencangkan 8 engsel kupu-kupu penghubung daun meja samping."}]'::jsonb,
  false,
  true,
  true,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'penyimpanan'),
  'Partisi Ruang & Rak Buku Modular "GridDivider 2x4"',
  'partisi-ruang-rak-buku-modular-griddivider-2x4',
  'Penyekat ruangan semi-transparan tanpa tembok yang membagi area tidur & ruang santai',
  'Bagi penghuni apartemen tipe studio atau loft, sekat dinding permanen membuat ruangan terasa sempit dan gelap. GridDivider berfungsi ganda sebagai partisi pemisah ruangan yang estetik sekaligus rak display buku, tanaman hias, dan kotak organizer dari kedua sisi.',
  1120000,
  1450000,
  'Decor',
  true,
  true,
  true,
  60000,
  'https://ruangkompak.id/manuals/RK-05-GridDivider.pdf',
  NULL,
  ARRAY['Bisa ditaruh horizontal (rendah/TV bench) atau vertikal (tinggi menyekat ruang)', 'Akses dua arah depan & belakang tidak menghalangi sirkulasi udara & cahaya alami', 'Termasuk kit pengaman tali anti goyang ke dinding (safety wall strap)', 'Ukuran kompartemen standar 33x33 cm muat kotak canvas organizer']::text[],
  ARRAY['Papan Partikel Berkualitas Tinggi Lapisan Foil Melamine', 'Anti Tipping Wall Strap Kit Included']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Posisi horizontal 2x4 kotak simpan"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80","caption":"Penyekat antara kasur dan living area di apartemen studio"}]'::jsonb,
  NULL,
  90,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Susun Grid Luar","instruction":"Sambungkan panel tepi atas dan samping dengan dowel kayu."},{"step":2,"title":"Masukkan Rak Pemisah","instruction":"Selipkan panel sekat kotak demi kotak."},{"step":3,"title":"Kunci Sekrup Utama","instruction":"Kencangkan 4 sekrup sudut menggunakan kunci L yang disediakan."}]'::jsonb,
  false,
  true,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Kursi Kerja Lipat Ergonomis "AeroFold Lumbar Mesh"',
  'kursi-kerja-lipat-ergonomis-aerofold-lumbar-mesh',
  'Kursi kerja ergonomis dengan sandaran jaring lumbar support yang bisa dilipat tipis 11 cm',
  'Bekerja WFH seharian di hunian kompak tanpa mengorbankan kesehatan tulang belakang. AeroFold memiliki penyangga pinggang ergonomis, armrest yang dapat dilipat ke atas (flip-up), dan saat selesai kerja seluruh sandaran punggung bisa dilipat rata lalu diselipkan di bawah kasur atau balik pintu.',
  649000,
  850000,
  'Office',
  true,
  true,
  true,
  45000,
  'https://ruangkompak.id/manuals/RK-06-AeroFold.pdf',
  NULL,
  ARRAY['Sandaran punggung dapat dilipat rata (folding backrest) hemat ruang', 'Flip-up armrest 90° sehingga kursi bisa didorong penuh masuk ke kolong meja', 'Mesh sejuk sirkulasi udara maksimal untuk iklim tropis', 'Ketinggian hidrolik gas lift class 3 bersertifikasi SGS']::text[],
  ARRAY['Mesh Breathable Korea 3D', 'Busa Injeksi Moulded Foam Tahan Kempes', 'Kaki Nylon Heavy Duty BIFMA Class 3']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1580481077195-c3a821a506cb?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Desain ramping dengan sandaran ergonomis"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80","caption":"Dipadukan dengan NookDesk: Kursi masuk habis ke kolong meja"}]'::jsonb,
  '{"length":58,"width":58,"height":48,"description":"Saat sandaran dilipat ke bawah (muat di kolong meja pendek)"}'::jsonb,
  130,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Pasang 5 Roda ke Kaki Bintang","instruction":"Tekan roda nilon hingga masuk ke soket kaki bintang."},{"step":2,"title":"Masukkan Tabung Gas Lift","instruction":"Tempatkan hidrolik ke lubang tengah kaki bintang."},{"step":3,"title":"Pasang Bodi Kursi","instruction":"Letakkan bantalan dudukan ke atas tabung gas lift."}]'::jsonb,
  true,
  true,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Kursi Santai Japandi "Komorebi Lounge Chair"',
  'kursi-santai-japandi-komorebi-lounge-chair',
  'Kursi santai minimalis kayu ash dengan dudukan boucle bernapas pas untuk sudut baca 1x1 meter',
  'Dibuat untuk melengkapi sudut kamar tidur atau living area yang mungil. Proporsi siluet rendah (low-profile) bergaya Japandi menciptakan ilusi langit-langit ruangan yang lebih tinggi dan lapang.',
  780000,
  1050000,
  'Living Room',
  true,
  true,
  true,
  35000,
  'https://ruangkompak.id/manuals/RK-07-Komorebi.pdf',
  NULL,
  ARRAY['Desain low-profile membuat langit-langit kamar tampak lebih tinggi', 'Sudut sandaran 105° relaksasi sempurna untuk membaca buku', 'Kaki kayu solid dengan bantalan karet silikon pelindung lantai', 'Kain bertekstur hangat mudah dibersihkan dengan vacuum kering']::text[],
  ARRAY['Rangka Kayu Solid Ash Natural', 'Kain Boucle Wool Lembut & Bernapas', 'Busa High Resilience D26']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Siluet organik kursi santai Komorebi"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80","caption":"Ditempatkan di sudut jendela apartemen studio 21 m²"}]'::jsonb,
  '{"length":64,"width":68,"height":72,"description":"Siluet rendah hemat ruang visual"}'::jsonb,
  150,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Buka Kemasan","instruction":"Bodi dan bantalan dudukan sudah terpasang utuh."},{"step":2,"title":"Kunci 4 Kaki Kayu","instruction":"Putar 4 kaki kayu solid ke ulir dasar kursi hingga kencang."}]'::jsonb,
  true,
  true,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'lampu-dekorasi'),
  'Lampu Lantai & Meja Sudut "Akari Glow Slim Arc"',
  'lampu-lantai-meja-sudut-akari-glow-slim-arc',
  'Lampu sudut tiang gantung tipis dengan dimmer sentuh 3 temperatur warna cahaya & baki organizer',
  'Penerangan ambient hangat yang menyatu dengan baki meja samping mini berdiameter 28 cm. Sangat menghemat luas lantai karena menggabungkan fungsi lampu baca dan nakas dalam satu tiang ramping.',
  489000,
  650000,
  'Lighting',
  true,
  true,
  true,
  25000,
  'https://ruangkompak.id/manuals/RK-08-AkariGlow.pdf',
  NULL,
  ARRAY['2-in-1 Lampu baca lantai + meja nakas baki organizer', 'Dimmer sentuh 3 temperatur warna (Warm White, Natural, Daylight)', 'Tapak pemberat baja padat anti roboh aman untuk ruangan sempit', 'Kabel tersembunyi rapi di dalam poros tiang']::text[],
  ARRAY['Tiang Baja Karbon Matte Black / Sand White', 'Kap Linen Anti Silau', 'Baki Kayu Solid Oak']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80","caption":"Studio Shot: Tiang ramping dengan baki meja samping"},{"type":"lifestyle","url":"https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80","caption":"Penerangan ambient malam di samping sofa Senja"}]'::jsonb,
  '{"length":28,"width":28,"height":152,"description":"Luas tapak hemat hanya 0.08 m² lantai"}'::jsonb,
  5,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Satukan Tiang Bawah","instruction":"Putar tiang bawah ke tapak pemberat dasar."},{"step":2,"title":"Pasang Baki & Tiang Atas","instruction":"Selipkan baki kayu oak dan kencangkan tiang atas."}]'::jsonb,
  false,
  true,
  true,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Wooden Sofa Chair',
  'wooden-sofa-chair',
  'Kursi santai berkancing tufted mewah dengan kaki kayu solid kokoh',
  'Kursi santai premium berdesain tufted button klasik dengan busa high-density empuk dan kaki kayu solid. Cocok untuk sudut baca, ruang santai apartemen, maupun kamar tidur.',
  1200000,
  2400000,
  'Living Room',
  false,
  false,
  true,
  30000,
  'https://ruangkompak.id/manuals/RK-09.pdf',
  NULL,
  ARRAY['Diskon 50% spesial koleksi Ruma', 'Bantalan punggung tufted ergonomis', 'Kaki kayu dengan pelindung lantai anti gores']::text[],
  ARRAY['Rangka Kayu Mahoni Solid Oven-Dry', 'Kain Fabric Linen Premium', 'Busa Inoac Royal Foam']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1580481077190-7361456dd06f?auto=format&fit=crop&w=800&q=80","caption":"Wooden Sofa Chair dengan detail kancing tufted klasik"}]'::jsonb,
  NULL,
  130,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Pasang Kaki Depan & Belakang","instruction":"Putar 4 kaki kayu solid ke drat dasar kursi hingga kencang."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Circular Sofa Chair',
  'circular-sofa-chair',
  'Kursi mangkuk papasan rotan bundar dengan bantalan tebal berlapis kain lembut',
  'Desain mangkuk bundar ikonis yang menopang seluruh postur tubuh secara santai. Sempurna untuk bersantai akhir pekan di balkon atau sudut ruang santai.',
  1350000,
  1500000,
  'Living Room',
  false,
  false,
  false,
  0,
  'https://ruangkompak.id/manuals/RK-10.pdf',
  NULL,
  ARRAY['Bantalan mangkok tebal ekstra empuk', 'Dudukan dapat disesuaikan sudut kemiringannya', 'Material rotan ramah lingkungan']::text[],
  ARRAY['Rangka Rotan Alami Kuat & Lentur', 'Bantalan Katun Tebal 12cm']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80","caption":"Circular Sofa Chair mangkuk rotan santai"}]'::jsonb,
  NULL,
  120,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Letakkan Mangkuk ke Tapak","instruction":"Posisikan mangkuk rotan di atas dudukan dasar dan pasang bantalan empuk."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'penyimpanan'),
  'Wooden Nightstand',
  'wooden-nightstand',
  'Meja nakas samping ranjang 2 laci kayu birch dengan handle bulat minimalis',
  'Penyimpanan esensial di samping tempat tidur dengan 2 laci luas ber-rel mulus untuk menyimpan buku bacaan, kacamata, obat, dan gadget malam hari.',
  810000,
  900000,
  'Bedroom',
  false,
  false,
  true,
  25000,
  'https://ruangkompak.id/manuals/RK-11.pdf',
  NULL,
  ARRAY['2 Laci geser penyimpanan tertutup', 'Kaki ramping tinggi memudahkan sapuan robot vacuum', 'Finishing anti tumpahan air']::text[],
  ARRAY['Solid Pine Wood & Birch Veneer', 'Rel Laci Metal Smooth-Glide']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=800&q=80","caption":"Wooden Nightstand 2 laci di samping tempat tidur"}]'::jsonb,
  NULL,
  40,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Pasang 4 Kaki Meja","instruction":"Sekrup 4 kaki kayu miring ke sudut bawah bodi laci."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'sofa-duduk'),
  'Bean Bag chair',
  'bean-bag-chair',
  'Kursi santai bean bag ergonomis dengan kontur punggung & bahan beludru premium',
  'Bean bag modern berbentuk kursi santai yang menopang punggung dengan butiran micro-bead EPS anti-kempes dan kain beludru lembut yang bisa dicuci.',
  1080000,
  1200000,
  'Living Room',
  false,
  false,
  false,
  0,
  '',
  NULL,
  ARRAY['Cover luar ber-resleting dapat dilepas & dicuci', 'Sangat ringan mudah dipindah-pindah', 'Bentuk ergonomis menopang tulang punggung']::text[],
  ARRAY['Kain Suede Beludru Hypoallergenic', 'Isi Butiran Micro-EPS Grade A']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80","caption":"Bean bag chair modern empuk"}]'::jsonb,
  NULL,
  110,
  'Mudah (15-20 mnt)',
  '[]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Wingback Chair',
  'wingback-chair',
  'Armchair kulit klasik model chesterfield dengan sandaran kepala sayap ikonis',
  'Armchair wingback mewah dengan balutan kulit sintetis premium warna cognac hangat dan detail kancing tufted. Menghadirkan wibawa dan kenyamanan maksimal di ruang kerja atau ruang tamu.',
  2400000,
  3000000,
  'Living Room',
  false,
  false,
  true,
  35000,
  'https://ruangkompak.id/manuals/RK-13.pdf',
  NULL,
  ARRAY['Sandaran sayap tinggi menopang leher', 'Material kulit anti air dan mudah dilap', 'Desain retro mid-century modern timeless']::text[],
  ARRAY['Rangka Kayu Solid Mahoni', 'Kulit Sintetis Vegan Leather Tahan Cakar', 'Busa Cetak High Rebound']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1586158291800-2665f07bba79?auto=format&fit=crop&w=800&q=80","caption":"Wingback chair kulit cognac klasik"}]'::jsonb,
  NULL,
  160,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Kencangkan 4 Kaki Kayu","instruction":"Pasang kaki kayu klasik ke sudut bawah kursi."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Red Gaming Chair',
  'red-gaming-chair',
  'Kursi kerja & gaming ergonomis racing high-back dengan lumbar support',
  'Kursi ergonomis racing pro dengan sandaran kepala bantal memori, bantal pinggang, armrest 3D, dan sandaran recline hingga 135 derajat untuk marathon kerja atau gaming.',
  1350000,
  1500000,
  'Office',
  false,
  false,
  true,
  50000,
  'https://ruangkompak.id/manuals/RK-14.pdf',
  NULL,
  ARRAY['Bantalan pinggang lumbar support empuk', 'Sandaran recline 90°-135°', 'Roda halus tidak menggores lantai parket/vinyl']::text[],
  ARRAY['Rangka Baja Tabung Seamless', 'Busa Injeksi Dingin Cold-Cure', 'Roda Karet Nilon Silent']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=800&q=80","caption":"Kursi gaming ergonomis hitam"}]'::jsonb,
  NULL,
  140,
  'Sedang (30-45 mnt)',
  '[{"step":1,"title":"Rakit Kaki Bintang & Gaslift","instruction":"Masukkan 5 roda ke kaki bintang dan pasang silinder gaslift Kelas 4."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Swivel Chair',
  'swivel-chair',
  'Kursi putar santai & kerja modern kulit karamel dengan kaki bintang krom',
  'Desain chic kontemporer memadukan kulit karamel berjahit geometris dengan rangka putar krom stainless. Menghidupkan suasana ruang kerja studio dengan siluet ramping.',
  900000,
  1500000,
  'Office',
  false,
  false,
  true,
  25000,
  'https://ruangkompak.id/manuals/RK-15.pdf',
  NULL,
  ARRAY['Diskon 40% Best Seller Ruma', 'Putaran 360 derajat lancar & senyap', 'Pengatur ketinggian hidrolik otomatis']::text[],
  ARRAY['Kulit Vegan Karamel Jahit Diamond', 'Kaki Bintang Baja Chrome Mirror-Finish']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=800&q=80","caption":"Swivel Chair kulit karamel modern"}]'::jsonb,
  NULL,
  120,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Pasang Dudukan ke Hidrolik","instruction":"Letakkan bodi dudukan di atas tabung hidrolik dan tekan kebawah."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'lampu-dekorasi'),
  'Table Lamp',
  'table-lamp',
  'Lampu meja keramik kerucut dengan kap kain linen peredam silau',
  'Lampu meja estetik dengan dasar keramik bertekstur alami dan kap lampu kerucut linen yang menghasilkan pendaran cahaya hangat (warm white 2700K) yang menenangkan mata.',
  600000,
  750000,
  'Lighting',
  false,
  false,
  false,
  0,
  '',
  NULL,
  ARRAY['Sudah termasuk bohlam LED Warm White 6W hemat energi', 'Kabel rajut kain vintage dengan sakelar on/off praktis', 'Pencahayaan difus nyaman untuk membaca']::text[],
  ARRAY['Bodi Keramik Porselen Handmade', 'Kap Lampu Fabric Linen Natural', 'Fitting E27 Kuningan']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80","caption":"Table lamp keramik elegan di atas meja"}]'::jsonb,
  NULL,
  5,
  'Mudah (15-20 mnt)',
  '[]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'penyimpanan'),
  'Nightstand Wooden',
  'nightstand-wooden',
  'Meja nakas kayu klasik 1 laci dengan rak terbuka bawah serbaguna',
  'Nakas bergaya farmhouse modern dengan laci atas untuk privasi dan rak terbuka di bagian bawah yang ideal untuk meletakkan keranjang rajut atau majalah favorit.',
  675000,
  750000,
  'Bedroom',
  false,
  false,
  true,
  25000,
  'https://ruangkompak.id/manuals/RK-17.pdf',
  NULL,
  ARRAY['Kombinasi laci tertutup & rak terbuka bawah', 'Kaki ukir bubut halus bergaya klasik modern', 'Ukuran pas untuk kamar tidur kompak']::text[],
  ARRAY['Kayu Karet Solid (Rubberwood)', 'Knob Kuningan Antik']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80","caption":"Nightstand wooden rak terbuka dan laci"}]'::jsonb,
  NULL,
  35,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Pasang Kaki Nakas","instruction":"Putar 4 kaki kayu bubut ke dasar bodi nakas."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Bar Stool',
  'bar-stool',
  'Kursi bar tinggi putar dengan dudukan kulit berlekuk ergonomis & footrest',
  'Kursi bar modern untuk meja kitchen island atau mini bar apartemen. Dudukan berbentuk cangkang berlapis kulit karamel empuk dengan pijakan kaki melingkar kokoh.',
  720000,
  900000,
  'Kitchen',
  false,
  false,
  true,
  20000,
  'https://ruangkompak.id/manuals/RK-18.pdf',
  NULL,
  ARRAY['Ring penopang kaki melingkar anti lelah', 'Ketinggian cocok untuk counter table 90-105 cm', 'Kaki ramping menghemat ruang gerak dapur']::text[],
  ARRAY['Kaki Kayu Ash Solid', 'Ring Footrest Baja Matte Black', 'Dudukan Kulit Sintetis']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80","caption":"Bar stool tinggi ramping untuk kitchen bar"}]'::jsonb,
  NULL,
  120,
  'Mudah (15-20 mnt)',
  '[{"step":1,"title":"Baut Ring Kaki","instruction":"Satukan 4 kaki kayu dengan ring penopang kaki baja hitam."}]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Bentwood Chair',
  'bentwood-chair',
  'Kursi makan kayu lengkung ikonis gaya bistro Wina dengan ketahanan tinggi',
  'Dibuat dengan teknik pembengkokan uap kayu solid (bentwood) tradisional. Menghadirkan siluet lengkung artistik yang ringan namun luar biasa kuat, cocok untuk meja makan studio.',
  600000,
  750000,
  'Kitchen',
  false,
  false,
  false,
  0,
  '',
  NULL,
  ARRAY['Struktur lengkung kayu tanpa sambungan rapuh', 'Sangat ringan mudah digeser saat bersantap', 'Desain klasik Eropa yang selalu tren']::text[],
  ARRAY['Kayu Beech Eropa Steam-Bent', 'Finishing Lacquer Ramah Lingkungan']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=800&q=80","caption":"Bentwood chair kayu lengkung estetik"}]'::jsonb,
  NULL,
  130,
  'Mudah (15-20 mnt)',
  '[]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;
INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = 'kursi'),
  'Brown Swivel chair',
  'brown-swivel-chair',
  'Kursi putar santai kulit cokelat empuk dengan kontur ergonomis kontemporer',
  'Kursi malas santai dengan permukaan kulit sintetis cokelat bertekstur lipatan drapery artistik dan kaki putar kokoh. Memberikan sensasi duduk santai yang relaks sehabis lelah beraktivitas seharian.',
  1350000,
  1500000,
  'Living Room',
  false,
  false,
  false,
  0,
  '',
  NULL,
  ARRAY['Drapery folds artistik & nyaman', 'Busa memory foam tidak mudah kempes', 'Mudah dibersihkan cukup dengan kain lembab']::text[],
  ARRAY['Kulit Vegan Saddle Brown Tahan Air', 'Busa Padat Shredded Memory Foam']::text[],
  '[{"type":"studio","url":"https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80","caption":"Brown bean bag chair kulit nyaman di ruang tamu"}]'::jsonb,
  NULL,
  130,
  'Mudah (15-20 mnt)',
  '[]'::jsonb,
  false,
  false,
  false,
  TRUE
) ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  original_price = EXCLUDED.original_price,
  room_type = EXCLUDED.room_type,
  is_customizable = EXCLUDED.is_customizable,
  is_multifunctional = EXCLUDED.is_multifunctional,
  assembly_available = EXCLUDED.assembly_available,
  assembly_fee = EXCLUDED.assembly_fee,
  assembly_manual_url = EXCLUDED.assembly_manual_url,
  features = EXCLUDED.features,
  materials = EXCLUDED.materials,
  gallery = EXCLUDED.gallery,
  compact_dimensions = EXCLUDED.compact_dimensions,
  weight_capacity_kg = EXCLUDED.weight_capacity_kg,
  assembly_difficulty = EXCLUDED.assembly_difficulty,
  assembly_steps = EXCLUDED.assembly_steps,
  is_best_seller = EXCLUDED.is_best_seller,
  is_space_saver = EXCLUDED.is_space_saver,
  is_new = EXCLUDED.is_new,
  is_active = EXCLUDED.is_active;

-- 3. PRODUCT VARIANTS
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'meja-lipat-dinding-kompak-nookdesk-3-in-1'),
  'RK-01-OAK',
  'Kayu Oak Alami',
  '#D2B48C',
  'HPL Motif Serat Kayu Oak Cerah',
  85,
  50,
  75,
  14500,
  899000,
  25,
  'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'meja-lipat-dinding-kompak-nookdesk-3-in-1'),
  'RK-01-WALNUT',
  'Kayu Walnut Gelap',
  '#5C4033',
  'HPL Motif Kayu Walnut Maskulin',
  85,
  50,
  75,
  14500,
  949000,
  25,
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'meja-lipat-dinding-kompak-nookdesk-3-in-1'),
  'RK-01-ASH',
  'Abu-abu Skandinavia',
  '#9E9E9E',
  'Matte Grey Anti-fingerprint HPL',
  85,
  50,
  75,
  14500,
  899000,
  25,
  'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'sofa-bed-minimalis-senja-2-seater-to-daybed'),
  'RK-02-SAGE',
  'Hijau Sage Lembut',
  '#7A907C',
  'Kain Woven Linen Natural Earth-tone',
  140,
  82,
  78,
  28000,
  2150000,
  25,
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'sofa-bed-minimalis-senja-2-seater-to-daybed'),
  'RK-02-TERRACOTTA',
  'Terracotta Hangat',
  '#C27A62',
  'Kain Woven Velvet Matte Terracotta',
  140,
  82,
  78,
  28000,
  2150000,
  25,
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'sofa-bed-minimalis-senja-2-seater-to-daybed'),
  'RK-02-CHARCOAL',
  'Charcoal Abu Gelap',
  '#333333',
  'Kain Melange Charcoal Tahan Kotor',
  140,
  82,
  78,
  28000,
  2150000,
  25,
  'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'ranjang-hidrolik-modula-liftbed-storage-120x200'),
  'RK-03-OAK-WHITE',
  'Kayu Oak & Krem',
  '#E0D0BE',
  'Kayu Oak Cerah & Kain Krem Lembut',
  208,
  126,
  95,
  52000,
  3450000,
  25,
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'ranjang-hidrolik-modula-liftbed-storage-120x200'),
  'RK-03-PURE-WHITE',
  'Putih Bersih Skandinavia',
  '#F0F0F0',
  'Melamine Matte Pure White Anti Gores',
  208,
  126,
  95,
  52000,
  3450000,
  25,
  'https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'meja-makan-kerja-transformasi-kinetik-drop-leaf-table'),
  'RK-04-OAK-NORDIC',
  'Kayu Birch Alami',
  '#DECBB7',
  'Permukaan Melamine Birch Tahan Panas',
  150,
  80,
  75,
  24000,
  1380000,
  25,
  'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'meja-makan-kerja-transformasi-kinetik-drop-leaf-table'),
  'RK-04-MATTE-BLACK',
  'Abu-abu Matte',
  '#616161',
  'Permukaan Abu-abu Anti Gores & Tahan Noda',
  150,
  80,
  75,
  24000,
  1420000,
  25,
  'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'partisi-ruang-rak-buku-modular-griddivider-2x4'),
  'RK-05-NATURAL-ASH',
  'Kayu Ash Terang',
  '#DDD1C1',
  'Kayu Ash Cerah Efek Natural',
  147,
  39,
  77,
  19000,
  1120000,
  25,
  'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'partisi-ruang-rak-buku-modular-griddivider-2x4'),
  'RK-05-PURE-WHITE-GRID',
  'Putih Minimalis',
  '#FDFDFD',
  'Permukaan Putih Cerah Reflektif',
  147,
  39,
  77,
  19000,
  1120000,
  25,
  'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'kursi-kerja-lipat-ergonomis-aerofold-lumbar-mesh'),
  'RK-06-AEROMESH-WHITE',
  'Putih & Sage',
  '#E2E8F0',
  'Rangka Putih & Jaring Mesh Lembut',
  58,
  58,
  92,
  8500,
  649000,
  25,
  'https://images.unsplash.com/photo-1580481077195-c3a821a506cb?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'kursi-kerja-lipat-ergonomis-aerofold-lumbar-mesh'),
  'RK-06-AEROMESH-BLACK',
  'Hitam Minimalis',
  '#1F2937',
  'Rangka Hitam Matte & Mesh Tahan Debu',
  58,
  58,
  92,
  8500,
  649000,
  25,
  'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'kursi-santai-japandi-komorebi-lounge-chair'),
  'RK-07-ASH-BOUCLE',
  'Kayu Ash & Kain Oat',
  '#EAE5D9',
  'Kayu Ash Alami & Kain Boucle Krem',
  64,
  68,
  72,
  9200,
  780000,
  25,
  'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'kursi-santai-japandi-komorebi-lounge-chair'),
  'RK-07-WALNUT-SAGE',
  'Kayu Walnut & Sage',
  '#7A907C',
  'Kayu Walnut Gelap & Kain Sage Green',
  64,
  68,
  72,
  9200,
  820000,
  25,
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'lampu-lantai-meja-sudut-akari-glow-slim-arc'),
  'RK-08-AKARI-BLACK',
  'Hitam Matte & Oak',
  '#262626',
  'Baja Hitam & Kayu Oak Alami',
  32,
  32,
  152,
  4800,
  489000,
  25,
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'lampu-lantai-meja-sudut-akari-glow-slim-arc'),
  'RK-08-AKARI-WHITE',
  'Putih Pasir & Kayu Ash',
  '#F5F5F0',
  'Baja Putih Pasir & Baki Kayu Cerah',
  32,
  32,
  152,
  4800,
  489000,
  25,
  'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'wooden-sofa-chair'),
  'RK-09-RK09-BEIGE',
  'Grey',
  '#9CA3AF',
  'Linen Fabric & Solid Wood',
  65,
  68,
  88,
  11000,
  1200000,
  25,
  'https://images.unsplash.com/photo-1580481077190-7361456dd06f?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'circular-sofa-chair'),
  'RK-10-RK10-RATTAN',
  'Brown',
  '#8B5A2B',
  'Natural Rattan & Thick Cushion',
  90,
  90,
  78,
  9500,
  1350000,
  25,
  'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'wooden-nightstand'),
  'RK-11-RK11-BIRCH',
  'Kayu Birch Alami',
  '#DEB887',
  'Solid Pine Wood',
  45,
  38,
  52,
  8500,
  810000,
  25,
  'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'bean-bag-chair'),
  'RK-12-RK12-GREY',
  'Abu Lembut',
  '#9E9E9E',
  'Premium Velvet Fabric',
  80,
  85,
  70,
  4200,
  1080000,
  25,
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'wingback-chair'),
  'RK-13-RK13-COGNAC',
  'Kulit Cognac Cokelat',
  '#8B4513',
  'Vegan Saddle Leather',
  78,
  82,
  105,
  18000,
  2400000,
  25,
  'https://images.unsplash.com/photo-1586158291800-2665f07bba79?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'red-gaming-chair'),
  'RK-14-RK14-BLACK',
  'Black',
  '#18181B',
  'Breathable PU Leather & Steel',
  66,
  66,
  128,
  15500,
  1350000,
  25,
  'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'swivel-chair'),
  'RK-15-RK15-CARAMEL',
  'Light Brown',
  '#C67D3A',
  'Caramel Leatherette & Chrome Base',
  58,
  58,
  86,
  9000,
  900000,
  25,
  'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'table-lamp'),
  'RK-16-RK16-CERAMIC',
  'Putih Keramik & Linen',
  '#F5F5F5',
  'Handmade Ceramic & Linen Fabric',
  28,
  28,
  46,
  2800,
  600000,
  25,
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'nightstand-wooden'),
  'RK-17-RK17-WOOD',
  'Kayu Honey Oak',
  '#C68B59',
  'Solid Rubberwood',
  42,
  35,
  58,
  7800,
  675000,
  25,
  'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'bar-stool'),
  'RK-18-RK18-STOOL',
  'Kulit Tembakau & Kayu Gelap',
  '#704214',
  'Faux Leather & Solid Ash Wood',
  44,
  44,
  95,
  6500,
  720000,
  25,
  'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'bentwood-chair'),
  'RK-19-RK19-BENTWOOD',
  'Kayu Beech Natural',
  '#C19A6B',
  'Solid Steam-Bent Beechwood',
  48,
  50,
  82,
  4800,
  600000,
  25,
  'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;
INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = 'brown-swivel-chair'),
  'RK-20-RK20-BROWN',
  'Kulit Tobacco Cokelat',
  '#8B4513',
  'Premium Vegan Leather & Memory Foam',
  88,
  85,
  72,
  6800,
  1350000,
  25,
  'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80'
) ON CONFLICT (sku) DO UPDATE SET
  product_id = EXCLUDED.product_id,
  color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex,
  material_name = EXCLUDED.material_name,
  length_cm = EXCLUDED.length_cm,
  width_cm = EXCLUDED.width_cm,
  height_cm = EXCLUDED.height_cm,
  weight_gram = EXCLUDED.weight_gram,
  price = EXCLUDED.price,
  stock = EXCLUDED.stock,
  image_url = EXCLUDED.image_url;

-- 4. ROOMS & HOTSPOTS
INSERT INTO public.rooms (name, slug, room_type, dimensions_label, description, cover_image_url, is_active)
VALUES ('Apartemen Studio 21 m² — Urban Work & Rest', 'studio', 'Apartemen Studio (Jakarta)', '21 m²', 'Menggabungkan area kerja ergonomis, ruang tamu santai, dan tempat tidur dengan penyimpanan masif tanpa rasa sesak.', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  room_type = EXCLUDED.room_type,
  dimensions_label = EXCLUDED.dimensions_label,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  is_active = EXCLUDED.is_active;
INSERT INTO public.rooms (name, slug, room_type, dimensions_label, description, cover_image_url, is_active)
VALUES ('Kamar Kos Minimalis 3x3.5 m — All-in-One Space', 'kos', 'Kamar Kos (Kuningan/Bandung)', '3x3.5 m', 'Trik menyulap kamar kos sempit terasa lega 2x lipat dengan ranjang hidrolik bagasi dan kursi lipat armrest.', 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1400&q=80', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  room_type = EXCLUDED.room_type,
  dimensions_label = EXCLUDED.dimensions_label,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  is_active = EXCLUDED.is_active;
INSERT INTO public.rooms (name, slug, room_type, dimensions_label, description, cover_image_url, is_active)
VALUES ('Pantry & Dining Studio — Fleksibilitas Ruang Makan', 'dining', 'Apartemen 1BR 32 m²', '32 m²', 'Area dapur & santai yang bisa berubah dari meja kopi ramping 25cm menjadi meja makan pesta 6 orang dalam sekejap.', 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1400&q=80', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  room_type = EXCLUDED.room_type,
  dimensions_label = EXCLUDED.dimensions_label,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  is_active = EXCLUDED.is_active;

DELETE FROM public.room_hotspots WHERE room_id IN (SELECT id FROM public.rooms WHERE slug IN ('studio', 'kos', 'dining'));
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'studio'),
  (SELECT id FROM public.products WHERE slug = 'meja-lipat-dinding-kompak-nookdesk-3-in-1'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-01-OAK'),
  28,
  42,
  'Meja Lipat Dinding NookDesk'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'studio'),
  (SELECT id FROM public.products WHERE slug = 'sofa-bed-minimalis-senja-2-seater-to-daybed'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-02-SAGE'),
  65,
  60,
  'Sofa Bed Senja 2-Seater'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'studio'),
  (SELECT id FROM public.products WHERE slug = 'partisi-ruang-rak-buku-modular-griddivider-2x4'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-05-NATURAL-ASH'),
  84,
  45,
  'Partisi Rak GridDivider'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'kos'),
  (SELECT id FROM public.products WHERE slug = 'ranjang-hidrolik-modula-liftbed-storage-120x200'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-03-OAK-WHITE'),
  52,
  62,
  'Ranjang Hidrolik Modula LiftBed'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'kos'),
  (SELECT id FROM public.products WHERE slug = 'kursi-kerja-lipat-ergonomis-aerofold-lumbar-mesh'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-06-AEROMESH-WHITE'),
  18,
  55,
  'Kursi Kerja Lipat AeroFold'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'kos'),
  (SELECT id FROM public.products WHERE slug = 'meja-lipat-dinding-kompak-nookdesk-3-in-1'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-01-OAK'),
  82,
  38,
  'Meja Gantung Dinding NookDesk'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'dining'),
  (SELECT id FROM public.products WHERE slug = 'meja-makan-kerja-transformasi-kinetik-drop-leaf-table'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-04-OAK-NORDIC'),
  48,
  58,
  'Meja Makan Fleksibel Kinetik'
);
INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = 'dining'),
  (SELECT id FROM public.products WHERE slug = 'partisi-ruang-rak-buku-modular-griddivider-2x4'),
  (SELECT id FROM public.product_variants WHERE sku = 'RK-05-NATURAL-ASH'),
  78,
  50,
  'Rak Penyekat GridDivider'
);

-- 5. BLOG POSTS
INSERT INTO public.blog_posts (
  slug, title, excerpt, content_markdown, cover_image_url,
  category, author_name, read_time_minutes, related_product_ids, is_published, published_at
) VALUES (
  'sofa-guide',
  'The Ultimate Guide to Choosing the Perfect Sofa',
  'Panduan lengkap memilih sofa kompak dan sofa bed multifungsi yang seimbang antara kenyamanan, proporsi ruang terbatas, dan daya tahan rangka.',
  'Memilih sofa untuk apartemen studio atau kamar kos memerlukan perhitungan dimensi yang presisi agar sirkulasi ruang tetap lega.

## Identifying Your Priorities: Comfort, Style, Durability
Tentukan apakah sofa akan dipakai sebagai dudukan santai harian atau juga sebagai tempat tidur tamu (*sofa bed*). Perhatikan kerapatan busa (*High-Resilience Foam*) dan konstruksi rangka kayu solid agar tidak mudah melengkung.

## Exploring Sofa Styles
Model 2-seater ramping atau mekanisme klik-klak 3 posisi memudahkan ruang tamu berubah fungsi menjadi area istirahat dalam hitungan detik tanpa memakan ruang lantai tambahan.

## Matching Your Sofa to Your Décor
Padukan warna kain netral seperti *Sage Green* atau *Cream Linen* dengan kaki kayu meruncing agar lantai di bawah sofa tetap terlihat lapang dan mudah dibersihkan.

## Cleaning and Maintenance Tips
- Gunakan pelapis kain *zippered* yang dapat dilepas dan dicuci berkala.
- Bersihkan debu mingguan dengan *vacuum cleaner* berujung sikat lembut.
- Rotasi bantal dudukan setiap kuartal agar keempukan busa tetap merata.
- Hindari paparan sinar matahari langsung terus-menerus agar warna kain terjaga.

## Protecting Your Investment
Ukur panjang, lebar, dan bukaan pintu sebelum memesan, lalu gunakan pelindung kaki furnitur agar lantai tetap bebas goresan.',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
  'Sofa',
  'Jerome Bell',
  12,
  ARRAY(SELECT id FROM public.products WHERE slug IN ('sofa-bed-minimalis-senja-2-seater-to-daybed', 'wooden-sofa-chair', 'circular-sofa-chair')),
  TRUE,
  '2024-04-14T09:00:00Z'::timestamptz
) ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  content_markdown = EXCLUDED.content_markdown,
  cover_image_url = EXCLUDED.cover_image_url,
  category = EXCLUDED.category,
  author_name = EXCLUDED.author_name,
  read_time_minutes = EXCLUDED.read_time_minutes,
  related_product_ids = EXCLUDED.related_product_ids,
  is_published = EXCLUDED.is_published,
  published_at = EXCLUDED.published_at;
INSERT INTO public.blog_posts (
  slug, title, excerpt, content_markdown, cover_image_url,
  category, author_name, read_time_minutes, related_product_ids, is_published, published_at
) VALUES (
  'material-furniture',
  'Choosing the Right Material for Your Furniture',
  'Mengenal perbedaan karakter kayu solid mahoni, plywood E0 berlapis HPL anti gores, dan kain woven breathable untuk iklim tropis.',
  'Kayu solid, engineered wood berlapis HPL, dan kain woven bertekstur memberikan ketahanan serta nuansa ruang yang berbeda untuk hunian urban.

## Identifying Your Priorities: Comfort, Style, Durability
Pada area kerja dengan aktivitas tinggi seperti meja lipat dinding, permukaan HPL anti gores lebih tahan terhadap tumpahan kopi dan gesekan laptop dibandingkan finishing cat tipis.

## Exploring Material Combinations
Kombinasi rangka baja galvanis dengan papan kayu oak atau walnut menghadirkan kekuatan struktur tinggi sekaligus profil visual yang tetap tipis dan ringan.

## Matching Materials to Your Décor
Pilih palet kayu hangat (*Natural Oak* atau *Teak*) untuk mencerahkan kamar sempit, dan *Dark Walnut* untuk aksen kontras di ruang kerja.

## Cleaning and Maintenance Tips
- Gunakan pelapis wax atau minyak mineral alami untuk menjaga kelembapan serat kayu mahoni dan oak.
- Hindari meletakkan furniture dekat sumber panas langsung atau radiasi pendingin ruangan AC.
- Bersihkan debu harian dengan kain microfiber halus tanpa bahan kimia keras.
- Lakukan pemeriksaan sekrup hardware sambungan setidaknya 6 bulan sekali.

## Protecting Your Investment
Memilih material berstandar emisi rendah (*Grade E0*) tidak hanya memperpanjang usia pakai furnitur, tetapi juga menjaga kualitas udara di dalam kamar berukuran kompak.',
  'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1600&q=85',
  'Materials',
  'Jerome Bell',
  8,
  ARRAY(SELECT id FROM public.products WHERE slug IN ('meja-lipat-dinding-kompak-nookdesk-3-in-1', 'partisi-ruang-rak-buku-modular-griddivider-2x4', 'wooden-nightstand')),
  TRUE,
  '2024-04-11T09:00:00Z'::timestamptz
) ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  content_markdown = EXCLUDED.content_markdown,
  cover_image_url = EXCLUDED.cover_image_url,
  category = EXCLUDED.category,
  author_name = EXCLUDED.author_name,
  read_time_minutes = EXCLUDED.read_time_minutes,
  related_product_ids = EXCLUDED.related_product_ids,
  is_published = EXCLUDED.is_published,
  published_at = EXCLUDED.published_at;
INSERT INTO public.blog_posts (
  slug, title, excerpt, content_markdown, cover_image_url,
  category, author_name, read_time_minutes, related_product_ids, is_published, published_at
) VALUES (
  'mid-century-design',
  'The Beauty of Mid-Century Modern Design',
  'Mengapa garis ramping, kaki meruncing, dan kehangatan kayu alami gaya Mid-Century tetap relevan untuk apartemen dan kos modern.',
  'Garis ramping, kurva organik, dan kehangatan kayu alami membuat gaya *Mid-Century Modern* tetap abadi dan sangat bersahabat bagi ruangan berukuran terbatas.

## Identifying Your Priorities: Comfort, Style, Durability
Desain Mid-Century menempatkan fungsi sebagai prioritas utama—setiap lengkungan sandaran dan sudut kaki dirancang mengikuti ergonomi tubuh tanpa ornamen berlebih.

## Exploring Iconic Silhouettes
Kursi berlengan kayu lengkung (*bentwood*) dan kaki miring memberi ilusi ruang lebih terbuka karena cahaya dapat mengalir bebas di bawah furnitur.

## Matching Mid-Century Pieces to Your Décor
Gabungkan satu *statement lounge chair* dengan lampu lantai sudut berprofil ramping untuk menciptakan sudut baca nyaman di ruang 3×3 meter.

## Cleaning and Maintenance Tips
- Bersihkan permukaan kain pelapis dengan vacuum cleaner berdaya hisap lembut.
- Lap tumpahan cairan secara perlahan dengan gerakan menyerap, bukan menggosok.
- Rotasi bantal dudukan setiap kuartal agar tingkat kelenturan busa tetap seimbang.
- Gunakan gorden filter UV untuk melindungi keaslian warna dari paparan matahari.

## Protecting Your Investment
Furnitur dengan siluet bersih dan material jujur mudah dipadupadankan ulang setiap kali Anda berpindah hunian.',
  'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?auto=format&fit=crop&w=1600&q=85',
  'Design',
  'Jerome Bell',
  10,
  ARRAY(SELECT id FROM public.products WHERE slug IN ('kursi-santai-japandi-komorebi-lounge-chair', 'wingback-chair', 'bentwood-chair')),
  TRUE,
  '2024-04-10T09:00:00Z'::timestamptz
) ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  content_markdown = EXCLUDED.content_markdown,
  cover_image_url = EXCLUDED.cover_image_url,
  category = EXCLUDED.category,
  author_name = EXCLUDED.author_name,
  read_time_minutes = EXCLUDED.read_time_minutes,
  related_product_ids = EXCLUDED.related_product_ids,
  is_published = EXCLUDED.is_published,
  published_at = EXCLUDED.published_at;
INSERT INTO public.blog_posts (
  slug, title, excerpt, content_markdown, cover_image_url,
  category, author_name, read_time_minutes, related_product_ids, is_published, published_at
) VALUES (
  'entryway-functional',
  'Revamping Your Entryway with Functional Furniture',
  'Trik menata area pintu masuk sempit agar rapi dengan meja lipat transformatif, rak penyekat, dan pencahayaan sudut hangat.',
  'Area pintu masuk merupakan kesan pertama dari hunian Anda—sekaligus titik paling rawan berantakan pada apartemen studio maupun kamar kos.

## Identifying Your Priorities: Comfort, Style, Durability
Fokuskan area ini pada penyimpanan vertikal dan furnitur berprofil tipis (kedalaman 25–35 cm) agar jalur keluar-masuk tidak pernah terhalang.

## Exploring Functional Entryway Setups
Gunakan partisi rak modular terbuka sebagai pembatas visual antara pintu masuk dan area tidur, sekaligus tempat meletakkan keranjang penyimpanan dan dekorasi.

## Matching Storage to Your Daily Flow
Meja *drop-leaf* yang dapat dilipat menjadi konsol ramping 25 cm sangat ideal menempel di dekat pintu untuk menaruh kunci, paket, atau diubah menjadi meja makan saat dibutuhkan.

## Cleaning and Maintenance Tips
- Sediakan baki tetesan air untuk payung basah agar tidak merusak lantai dan kayu meja konsol.
- Gunakan laci tertutup untuk menyimpan kunci, tagihan, dan kacamata agar tetap rapi.
- Pilih bangku dengan ruang simpan sepatu terintegrasi di bagian bawah.
- Letakkan cermin dinding multifungsi untuk memantulkan cahaya alami di koridor sempit.

## Protecting Your Investment
Dengan organisasi zona masuk yang tepat, seluruh ruangan utama akan terasa jauh lebih tenang dan tertata.',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=85',
  'Space Saving',
  'Jerome Bell',
  6,
  ARRAY(SELECT id FROM public.products WHERE slug IN ('meja-makan-kerja-transformasi-kinetik-drop-leaf-table', 'partisi-ruang-rak-buku-modular-griddivider-2x4', 'lampu-lantai-meja-sudut-akari-glow-slim-arc')),
  TRUE,
  '2024-04-09T09:00:00Z'::timestamptz
) ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  content_markdown = EXCLUDED.content_markdown,
  cover_image_url = EXCLUDED.cover_image_url,
  category = EXCLUDED.category,
  author_name = EXCLUDED.author_name,
  read_time_minutes = EXCLUDED.read_time_minutes,
  related_product_ids = EXCLUDED.related_product_ids,
  is_published = EXCLUDED.is_published,
  published_at = EXCLUDED.published_at;

-- ============================================================================
-- 6. PANDUAN PEMBUATAN AKUN DEMO (Manual via Supabase Dashboard)
-- ============================================================================
-- Jangan menyisipkan baris langsung ke auth.users lewat SQL seed agar bcrypt
-- salt & metadata Supabase Auth selalu valid. Langkah pembuatan akun demo:
--   1. Buka Supabase Dashboard -> Authentication -> Users -> Add user -> Create new user
--   2. Buat akun Customer (centang "Auto Confirm User"):
--        Email    : customer@ruma.test
--        Password : RumaDemo#2026
--   3. Buat akun Admin (centang "Auto Confirm User"):
--        Email    : admin@ruma.test
--        Password : RumaDemo#2026
--   4. Jalankan statement di bawah ini (aman dijalankan berulang / idempoten)
--      di SQL Editor untuk mempromosikan admin@ruma.test menjadi role = 'admin':
UPDATE public.profiles
SET role = 'admin', full_name = 'Admin RUMA'
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'admin@ruma.test'
);

UPDATE public.profiles
SET full_name = 'Pelanggan Demo RUMA'
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'customer@ruma.test'
);

-- 7. PROMO CODES (Voucher Pengguna Baru RUMA25)
INSERT INTO public.promo_codes (
  code,
  title,
  description,
  discount_type,
  discount_value,
  max_discount_amount,
  min_purchase_amount,
  usage_limit,
  per_user_limit,
  new_user_only,
  is_active
) VALUES (
  'RUMA25',
  'Diskon Pengguna Baru 25%',
  'Potongan 25% khusus pesanan pertama dalam 30 hari sejak pendaftaran akun.',
  'percentage',
  25,
  NULL,
  0,
  NULL,
  1,
  TRUE,
  TRUE
)
ON CONFLICT (code) DO NOTHING;

COMMIT;
