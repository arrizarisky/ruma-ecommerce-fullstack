import type { CatalogProduct, RoomWithHotspots } from '@/types/catalog';

interface DefaultHotspotSeed {
  id: string;
  productSlug: string;
  productName: string;
  categoryName: string;
  categorySlug: string;
  basePrice: number;
  imageUrl: string;
  dimensions: { length: number; width: number; height: number };
  xPercent: number;
  yPercent: number;
  sortOrder: number;
  note: string;
}

interface DefaultRoomSeed {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  dimensionsLabel: string;
  description: string;
  imageUrl: string;
  bundleDiscountPercent: number;
  sortOrder: number;
  hotspots: DefaultHotspotSeed[];
}

const DEFAULT_ROOM_SEEDS: DefaultRoomSeed[] = [
  {
    id: 'default-room-studio',
    slug: 'studio',
    title: 'Apartemen Studio (Jakarta)',
    subtitle: 'Apartemen Studio 21 m² — Urban Work & Rest',
    dimensionsLabel: '21 m²',
    description:
      'Menggabungkan area kerja ergonomis, ruang tamu santai, dan tempat tidur dengan penyimpanan masif tanpa rasa sesak.',
    imageUrl:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80',
    bundleDiscountPercent: 10,
    sortOrder: 0,
    hotspots: [
      {
        id: 'default-hs-studio-1',
        productSlug: 'meja-lipat-dinding-kompak-nookdesk-3-in-1',
        productName: 'Meja Lipat Dinding Kompak "NookDesk 3-in-1"',
        categoryName: 'Meja',
        categorySlug: 'meja',
        basePrice: 899000,
        imageUrl:
          'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 85, width: 50, height: 60 },
        xPercent: 28,
        yPercent: 42,
        sortOrder: 1,
        note: 'Meja Lipat Dinding NookDesk',
      },
      {
        id: 'default-hs-studio-2',
        productSlug: 'sofa-bed-minimalis-senja-2-seater-to-daybed',
        productName: 'Sofa Bed Minimalis "Senja 2-Seater to Daybed"',
        categoryName: 'Sofa & Duduk',
        categorySlug: 'sofa-duduk',
        basePrice: 2150000,
        imageUrl:
          'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 140, width: 85, height: 78 },
        xPercent: 65,
        yPercent: 60,
        sortOrder: 2,
        note: 'Sofa Bed Senja 2-Seater',
      },
      {
        id: 'default-hs-studio-3',
        productSlug: 'partisi-ruang-rak-buku-modular-griddivider-2x4',
        productName: 'Partisi Ruang & Rak Buku Modular "GridDivider 2x4"',
        categoryName: 'Penyimpanan',
        categorySlug: 'penyimpanan',
        basePrice: 1120000,
        imageUrl:
          'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 77, width: 39, height: 147 },
        xPercent: 84,
        yPercent: 45,
        sortOrder: 3,
        note: 'Partisi Rak GridDivider',
      },
    ],
  },
  {
    id: 'default-room-kos',
    slug: 'kos',
    title: 'Kamar Kos (Kuningan/Bandung)',
    subtitle: 'Kamar Kos Minimalis 3x3.5 m — All-in-One Space',
    dimensionsLabel: '3x3.5 m',
    description:
      'Trik menyulap kamar kos sempit terasa lega 2x lipat dengan ranjang hidrolik bagasi dan kursi lipat armrest.',
    imageUrl:
      'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1400&q=80',
    bundleDiscountPercent: 10,
    sortOrder: 1,
    hotspots: [
      {
        id: 'default-hs-kos-1',
        productSlug: 'ranjang-hidrolik-modula-liftbed-storage-120x200',
        productName: 'Ranjang Hidrolik "Modula LiftBed Storage (120x200)"',
        categoryName: 'Tempat Tidur',
        categorySlug: 'tempat-tidur',
        basePrice: 3450000,
        imageUrl:
          'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 205, width: 125, height: 95 },
        xPercent: 52,
        yPercent: 62,
        sortOrder: 1,
        note: 'Ranjang Hidrolik Modula LiftBed',
      },
      {
        id: 'default-hs-kos-2',
        productSlug: 'kursi-kerja-lipat-ergonomis-aerofold-lumbar-mesh',
        productName: 'Kursi Kerja Lipat Ergonomis "AeroFold Lumbar Mesh"',
        categoryName: 'Kursi',
        categorySlug: 'kursi',
        basePrice: 649000,
        imageUrl:
          'https://images.unsplash.com/photo-1580481077195-c3a821a506cb?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 58, width: 58, height: 92 },
        xPercent: 18,
        yPercent: 55,
        sortOrder: 2,
        note: 'Kursi Kerja Lipat AeroFold',
      },
      {
        id: 'default-hs-kos-3',
        productSlug: 'meja-lipat-dinding-kompak-nookdesk-3-in-1',
        productName: 'Meja Lipat Dinding Kompak "NookDesk 3-in-1"',
        categoryName: 'Meja',
        categorySlug: 'meja',
        basePrice: 899000,
        imageUrl:
          'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 85, width: 50, height: 60 },
        xPercent: 82,
        yPercent: 38,
        sortOrder: 3,
        note: 'Meja Gantung Dinding NookDesk',
      },
    ],
  },
  {
    id: 'default-room-dining',
    slug: 'dining',
    title: 'Apartemen 1BR 32 m²',
    subtitle: 'Pantry & Dining Studio — Fleksibilitas Ruang Makan',
    dimensionsLabel: '32 m²',
    description:
      'Area dapur & santai yang bisa berubah dari meja kopi ramping 25cm menjadi meja makan pesta 6 orang dalam sekejap.',
    imageUrl:
      'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1400&q=80',
    bundleDiscountPercent: 10,
    sortOrder: 2,
    hotspots: [
      {
        id: 'default-hs-dining-1',
        productSlug: 'meja-makan-kerja-transformasi-kinetik-drop-leaf-table',
        productName: 'Meja Makan & Kerja Transformasi "Kinetik Drop-Leaf Table"',
        categoryName: 'Multifungsi',
        categorySlug: 'multifungsi',
        basePrice: 1380000,
        imageUrl:
          'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 150, width: 80, height: 75 },
        xPercent: 48,
        yPercent: 58,
        sortOrder: 1,
        note: 'Meja Makan Fleksibel Kinetik',
      },
      {
        id: 'default-hs-dining-2',
        productSlug: 'partisi-ruang-rak-buku-modular-griddivider-2x4',
        productName: 'Partisi Ruang & Rak Buku Modular "GridDivider 2x4"',
        categoryName: 'Penyimpanan',
        categorySlug: 'penyimpanan',
        basePrice: 1120000,
        imageUrl:
          'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=1000&q=80',
        dimensions: { length: 77, width: 39, height: 147 },
        xPercent: 78,
        yPercent: 50,
        sortOrder: 2,
        note: 'Rak Penyekat GridDivider',
      },
    ],
  },
];

function createStubCatalogProduct(seed: DefaultHotspotSeed): CatalogProduct {
  const defaultVariant = {
    id: `${seed.id}-variant`,
    productId: `${seed.id}-product`,
    sku: seed.productSlug.toUpperCase(),
    colorName: 'Natural',
    colorHex: '#C8A97E',
    materialName: 'Solid Wood & HPL',
    lengthCm: seed.dimensions.length,
    widthCm: seed.dimensions.width,
    heightCm: seed.dimensions.height,
    weightGram: 10000,
    price: seed.basePrice,
    stock: 0,
    imageUrl: seed.imageUrl,
  };

  return {
    id: `${seed.id}-product`,
    categoryId: `${seed.categorySlug}-category`,
    categoryName: seed.categoryName,
    categorySlug: seed.categorySlug,
    name: seed.productName,
    slug: seed.productSlug,
    tagline: '',
    description: seed.note,
    basePrice: seed.basePrice,
    originalPrice: null,
    roomType: null,
    isCustomizable: false,
    isMultifunctional: true,
    assemblyAvailable: true,
    assemblyFee: 0,
    assemblyManualUrl: null,
    arModelUrl: null,
    features: [],
    materials: [],
    gallery: [{ type: 'studio', url: seed.imageUrl, caption: seed.productName }],
    dimensions: seed.dimensions,
    compactDimensions: null,
    weightKg: 10,
    weightCapacityKg: null,
    assemblyDifficulty: null,
    assemblySteps: [],
    isBestSeller: false,
    isSpaceSaver: true,
    isNew: false,
    inStock: false,
    rating: null,
    reviewCount: 0,
    variants: [defaultVariant],
    defaultVariant,
  };
}

export function buildFallbackRoomScenes(
  activeProducts: CatalogProduct[] = []
): RoomWithHotspots[] {
  const productBySlug = new Map(activeProducts.map((p) => [p.slug, p]));

  return DEFAULT_ROOM_SEEDS.map((room) => ({
    id: room.id,
    name: room.subtitle,
    title: room.title,
    subtitle: room.subtitle,
    slug: room.slug,
    roomType: room.title,
    dimensionsLabel: room.dimensionsLabel,
    description: room.description,
    coverImageUrl: room.imageUrl,
    imageUrl: room.imageUrl,
    bundleDiscountPercent: room.bundleDiscountPercent,
    sortOrder: room.sortOrder,
    hotspots: room.hotspots.map((spot) => {
      const matchedProduct =
        productBySlug.get(spot.productSlug) ?? createStubCatalogProduct(spot);
      return {
        id: spot.id,
        roomId: room.id,
        roomSceneId: room.id,
        productId: matchedProduct.id,
        variantId: matchedProduct.defaultVariant.id,
        defaultVariantId: matchedProduct.defaultVariant.id,
        xPercent: spot.xPercent,
        yPercent: spot.yPercent,
        sortOrder: spot.sortOrder,
        note: spot.note,
        product: matchedProduct,
        variant: matchedProduct.defaultVariant,
      };
    }),
  }));
}
