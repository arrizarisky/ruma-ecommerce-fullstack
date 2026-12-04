import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_PRODUCTS } from '../../legacy-ui/src/data/products';
import { ROOM_SCENES } from '../../legacy-ui/src/data/rooms';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sqlString(value: string | null | undefined): string {
  if (value === null || value === undefined) return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlTextArray(values: string[] | undefined): string {
  if (!values || values.length === 0) return `'{}'::text[]`;
  return `ARRAY[${values.map((v) => sqlString(v)).join(', ')}]::text[]`;
}

function sqlJsonb(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  return `${sqlString(JSON.stringify(value))}::jsonb`;
}

function extractDimensionsLabel(slug: string, title: string, roomType: string): string {
  if (slug === 'studio') return '21 m²';
  if (slug === 'kos') return '3x3.5 m';
  if (slug === 'dining') return '32 m²';
  const match = `${title} ${roomType}`.match(/(\d+(?:[.,]\d+)?\s*(?:x\s*\d+(?:[.,]\d+)?\s*m|m²))/i);
  return match ? match[1] : roomType;
}

interface BlogSeed {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  publishedAt: string;
  relatedProductSlugs: string[];
  contentMarkdown: string;
}

const BLOG_POSTS: BlogSeed[] = [
  {
    slug: 'sofa-guide',
    title: 'The Ultimate Guide to Choosing the Perfect Sofa',
    excerpt:
      'Panduan lengkap memilih sofa kompak dan sofa bed multifungsi yang seimbang antara kenyamanan, proporsi ruang terbatas, dan daya tahan rangka.',
    category: 'Sofa',
    authorName: 'Jerome Bell',
    readTimeMinutes: 12,
    coverImageUrl:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
    publishedAt: '2024-04-14T09:00:00Z',
    relatedProductSlugs: [
      'sofa-bed-minimalis-senja-2-seater-to-daybed',
      'wooden-sofa-chair',
      'circular-sofa-chair',
    ],
    contentMarkdown: `Memilih sofa untuk apartemen studio atau kamar kos memerlukan perhitungan dimensi yang presisi agar sirkulasi ruang tetap lega.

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
Ukur panjang, lebar, dan bukaan pintu sebelum memesan, lalu gunakan pelindung kaki furnitur agar lantai tetap bebas goresan.`,
  },
  {
    slug: 'material-furniture',
    title: 'Choosing the Right Material for Your Furniture',
    excerpt:
      'Mengenal perbedaan karakter kayu solid mahoni, plywood E0 berlapis HPL anti gores, dan kain woven breathable untuk iklim tropis.',
    category: 'Materials',
    authorName: 'Jerome Bell',
    readTimeMinutes: 8,
    coverImageUrl:
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1600&q=85',
    publishedAt: '2024-04-11T09:00:00Z',
    relatedProductSlugs: [
      'meja-lipat-dinding-kompak-nookdesk-3-in-1',
      'partisi-ruang-rak-buku-modular-griddivider-2x4',
      'wooden-nightstand',
    ],
    contentMarkdown: `Kayu solid, engineered wood berlapis HPL, dan kain woven bertekstur memberikan ketahanan serta nuansa ruang yang berbeda untuk hunian urban.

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
Memilih material berstandar emisi rendah (*Grade E0*) tidak hanya memperpanjang usia pakai furnitur, tetapi juga menjaga kualitas udara di dalam kamar berukuran kompak.`,
  },
  {
    slug: 'mid-century-design',
    title: 'The Beauty of Mid-Century Modern Design',
    excerpt:
      'Mengapa garis ramping, kaki meruncing, dan kehangatan kayu alami gaya Mid-Century tetap relevan untuk apartemen dan kos modern.',
    category: 'Design',
    authorName: 'Jerome Bell',
    readTimeMinutes: 10,
    coverImageUrl:
      'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?auto=format&fit=crop&w=1600&q=85',
    publishedAt: '2024-04-10T09:00:00Z',
    relatedProductSlugs: [
      'kursi-santai-japandi-komorebi-lounge-chair',
      'wingback-chair',
      'bentwood-chair',
    ],
    contentMarkdown: `Garis ramping, kurva organik, dan kehangatan kayu alami membuat gaya *Mid-Century Modern* tetap abadi dan sangat bersahabat bagi ruangan berukuran terbatas.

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
Furnitur dengan siluet bersih dan material jujur mudah dipadupadankan ulang setiap kali Anda berpindah hunian.`,
  },
  {
    slug: 'entryway-functional',
    title: 'Revamping Your Entryway with Functional Furniture',
    excerpt:
      'Trik menata area pintu masuk sempit agar rapi dengan meja lipat transformatif, rak penyekat, dan pencahayaan sudut hangat.',
    category: 'Space Saving',
    authorName: 'Jerome Bell',
    readTimeMinutes: 6,
    coverImageUrl:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=85',
    publishedAt: '2024-04-09T09:00:00Z',
    relatedProductSlugs: [
      'meja-makan-kerja-transformasi-kinetik-drop-leaf-table',
      'partisi-ruang-rak-buku-modular-griddivider-2x4',
      'lampu-lantai-meja-sudut-akari-glow-slim-arc',
    ],
    contentMarkdown: `Area pintu masuk merupakan kesan pertama dari hunian Anda—sekaligus titik paling rawan berantakan pada apartemen studio maupun kamar kos.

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
Dengan organisasi zona masuk yang tepat, seluruh ruangan utama akan terasa jauh lebih tenang dan tertata.`,
  },
];

function buildSeedSql(): string {
  const lines: string[] = [];
  lines.push('-- ============================================================================');
  lines.push('-- RUMA E-Commerce — Seed Data (Generated from legacy-ui/src/data/*.ts)');
  lines.push('-- Jalankan setelah seluruh migrasi 0001..0005 selesai.');
  lines.push('-- ============================================================================');
  lines.push('BEGIN;');
  lines.push('');

  // 1. CATEGORIES
  const categoryMap = new Map<string, { name: string; slug: string; roomTypeCounts: Map<string, number> }>();
  for (const p of INITIAL_PRODUCTS) {
    const slug = slugify(p.category);
    let entry = categoryMap.get(slug);
    if (!entry) {
      entry = { name: p.category, slug, roomTypeCounts: new Map() };
      categoryMap.set(slug, entry);
    }
    const rt = p.roomType ?? 'Living Room';
    entry.roomTypeCounts.set(rt, (entry.roomTypeCounts.get(rt) ?? 0) + 1);
  }

  lines.push('-- 1. CATEGORIES');
  for (const cat of categoryMap.values()) {
    let bestRoomType = 'Living Room';
    let bestCount = -1;
    for (const [rt, count] of cat.roomTypeCounts.entries()) {
      if (count > bestCount) {
        bestCount = count;
        bestRoomType = rt;
      }
    }
    lines.push(
      `INSERT INTO public.categories (name, slug, room_type) VALUES (${sqlString(cat.name)}, ${sqlString(cat.slug)}, ${sqlString(bestRoomType)}) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, room_type = EXCLUDED.room_type;`
    );
  }
  lines.push('');

  // 2. PRODUCTS & VARIANTS
  const productSlugByLegacyId = new Map<string, string>();
  const defaultVariantSkuByLegacyId = new Map<string, string>();

  lines.push('-- 2. PRODUCTS');
  for (const p of INITIAL_PRODUCTS) {
    const prodSlug = slugify(p.name);
    const catSlug = slugify(p.category);
    productSlugByLegacyId.set(p.id, prodSlug);

    const isCustomizable = p.variants.length > 1;
    const isMultifunctional = Boolean(
      p.isSpaceSaver || p.compactDimensions || p.category === 'Multifungsi'
    );
    const assemblyAvailable = p.assemblyFee > 0;

    lines.push(
      `INSERT INTO public.products (
  category_id, name, slug, tagline, description, base_price, original_price, room_type,
  is_customizable, is_multifunctional, assembly_available, assembly_fee,
  assembly_manual_url, ar_model_url, features, materials, gallery,
  compact_dimensions, weight_capacity_kg, assembly_difficulty, assembly_steps,
  is_best_seller, is_space_saver, is_new, is_active
) VALUES (
  (SELECT id FROM public.categories WHERE slug = ${sqlString(catSlug)}),
  ${sqlString(p.name)},
  ${sqlString(prodSlug)},
  ${sqlString(p.tagline)},
  ${sqlString(p.description)},
  ${Math.round(p.price)},
  ${p.originalPrice ? Math.round(p.originalPrice) : 'NULL'},
  ${sqlString(p.roomType ?? null)},
  ${isCustomizable},
  ${isMultifunctional},
  ${assemblyAvailable},
  ${Math.round(p.assemblyFee)},
  ${sqlString(p.assemblyManualUrl ?? null)},
  NULL,
  ${sqlTextArray(p.features)},
  ${sqlTextArray(p.materials)},
  ${sqlJsonb(p.images)},
  ${sqlJsonb(p.compactDimensions ?? null)},
  ${p.weightCapacityKg ?? 'NULL'},
  ${sqlString(p.assemblyDifficulty)},
  ${sqlJsonb(p.assemblySteps)},
  ${Boolean(p.isBestSeller)},
  ${Boolean(p.isSpaceSaver)},
  ${Boolean(p.isNew)},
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
  is_active = EXCLUDED.is_active;`
    );
  }
  lines.push('');

  lines.push('-- 3. PRODUCT VARIANTS');
  for (const p of INITIAL_PRODUCTS) {
    const prodSlug = productSlugByLegacyId.get(p.id)!;
    const weightGram = Math.round(p.weightKg * 1000);
    const stock = p.inStock === false ? 0 : 25;

    for (const v of p.variants) {
      const sku = `${p.id.toUpperCase()}-${v.id.replace(/^v-/, '').toUpperCase()}`;
      if (v.id === p.defaultVariantId) {
        defaultVariantSkuByLegacyId.set(p.id, sku);
      }
      const variantPrice = Math.round(p.price + v.priceModifier);

      lines.push(
        `INSERT INTO public.product_variants (
  product_id, sku, color_name, color_hex, material_name,
  length_cm, width_cm, height_cm, weight_gram, price, stock, image_url
) VALUES (
  (SELECT id FROM public.products WHERE slug = ${sqlString(prodSlug)}),
  ${sqlString(sku)},
  ${sqlString(v.colorName)},
  ${sqlString(v.colorHex)},
  ${sqlString(v.material)},
  ${Math.round(p.dimensions.length)},
  ${Math.round(p.dimensions.width)},
  ${Math.round(p.dimensions.height)},
  ${weightGram},
  ${variantPrice},
  ${stock},
  ${sqlString(v.image)}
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
  image_url = EXCLUDED.image_url;`
      );
    }
  }
  lines.push('');

  // 4. ROOMS & ROOM HOTSPOTS
  const roomSlugs: string[] = [];
  lines.push('-- 4. ROOMS & HOTSPOTS');
  for (const room of ROOM_SCENES) {
    const roomSlug = room.id.replace(/^room-/, '');
    roomSlugs.push(roomSlug);
    const dimensionsLabel = extractDimensionsLabel(roomSlug, room.title, room.roomType);

    lines.push(
      `INSERT INTO public.rooms (name, slug, room_type, dimensions_label, description, cover_image_url, is_active)
VALUES (${sqlString(room.title)}, ${sqlString(roomSlug)}, ${sqlString(room.roomType)}, ${sqlString(dimensionsLabel)}, ${sqlString(room.concept)}, ${sqlString(room.image)}, TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  room_type = EXCLUDED.room_type,
  dimensions_label = EXCLUDED.dimensions_label,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  is_active = EXCLUDED.is_active;`
    );
  }
  lines.push('');

  lines.push(
    `DELETE FROM public.room_hotspots WHERE room_id IN (SELECT id FROM public.rooms WHERE slug IN (${roomSlugs.map(sqlString).join(', ')}));`
  );
  for (const room of ROOM_SCENES) {
    const roomSlug = room.id.replace(/^room-/, '');
    for (const hotspot of room.hotspots) {
      const prodSlug = productSlugByLegacyId.get(hotspot.productId);
      const defaultSku = defaultVariantSkuByLegacyId.get(hotspot.productId);
      if (!prodSlug) {
        throw new Error(`Hotspot references unknown productId: ${hotspot.productId}`);
      }
      lines.push(
        `INSERT INTO public.room_hotspots (room_id, product_id, default_variant_id, x_percent, y_percent, note)
VALUES (
  (SELECT id FROM public.rooms WHERE slug = ${sqlString(roomSlug)}),
  (SELECT id FROM public.products WHERE slug = ${sqlString(prodSlug)}),
  ${defaultSku ? `(SELECT id FROM public.product_variants WHERE sku = ${sqlString(defaultSku)})` : 'NULL'},
  ${hotspot.x},
  ${hotspot.y},
  ${sqlString(hotspot.label)}
);`
      );
    }
  }
  lines.push('');

  // 5. BLOG POSTS
  lines.push('-- 5. BLOG POSTS');
  for (const post of BLOG_POSTS) {
    lines.push(
      `INSERT INTO public.blog_posts (
  slug, title, excerpt, content_markdown, cover_image_url,
  category, author_name, read_time_minutes, related_product_ids, is_published, published_at
) VALUES (
  ${sqlString(post.slug)},
  ${sqlString(post.title)},
  ${sqlString(post.excerpt)},
  ${sqlString(post.contentMarkdown)},
  ${sqlString(post.coverImageUrl)},
  ${sqlString(post.category)},
  ${sqlString(post.authorName)},
  ${post.readTimeMinutes},
  ARRAY(SELECT id FROM public.products WHERE slug IN (${post.relatedProductSlugs.map(sqlString).join(', ')})),
  TRUE,
  ${sqlString(post.publishedAt)}::timestamptz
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
  published_at = EXCLUDED.published_at;`
    );
  }
  lines.push('');

  // 6. PANDUAN AKUN DEMO (Supabase Dashboard)
  lines.push('-- ============================================================================');
  lines.push('-- 6. PANDUAN PEMBUATAN AKUN DEMO (Manual via Supabase Dashboard)');
  lines.push('-- ============================================================================');
  lines.push('-- Jangan menyisipkan baris langsung ke auth.users lewat SQL seed agar bcrypt');
  lines.push('-- salt & metadata Supabase Auth selalu valid. Langkah pembuatan akun demo:');
  lines.push('--   1. Buka Supabase Dashboard -> Authentication -> Users -> Add user -> Create new user');
  lines.push('--   2. Buat akun Customer (centang "Auto Confirm User"):');
  lines.push('--        Email    : customer@ruma.test');
  lines.push('--        Password : RumaDemo#2026');
  lines.push('--   3. Buat akun Admin (centang "Auto Confirm User"):');
  lines.push('--        Email    : admin@ruma.test');
  lines.push('--        Password : RumaDemo#2026');
  lines.push('--   4. Jalankan statement di bawah ini (aman dijalankan berulang / idempoten)');
  lines.push('--      di SQL Editor untuk mempromosikan admin@ruma.test menjadi role = \'admin\':');
  lines.push('UPDATE public.profiles');
  lines.push("SET role = 'admin', full_name = 'Admin RUMA'");
  lines.push('WHERE id IN (');
  lines.push("  SELECT id FROM auth.users WHERE email = 'admin@ruma.test'");
  lines.push(');');
  lines.push('');
  lines.push('UPDATE public.profiles');
  lines.push("SET full_name = 'Pelanggan Demo RUMA'");
  lines.push('WHERE id IN (');
  lines.push("  SELECT id FROM auth.users WHERE email = 'customer@ruma.test'");
  lines.push(');');
  lines.push('');
  lines.push('COMMIT;');
  lines.push('');

  return lines.join('\n');
}

const outPath = path.resolve(process.cwd(), 'supabase', 'seed.sql');
fs.writeFileSync(outPath, buildSeedSql(), 'utf8');
console.log(`Generated ${outPath} successfully (${INITIAL_PRODUCTS.length} products, ${ROOM_SCENES.length} rooms, ${BLOG_POSTS.length} blog posts).`);
