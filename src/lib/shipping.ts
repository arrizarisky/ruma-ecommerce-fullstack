import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { CargoTier, ShippingCityOption } from '@/lib/constants/cities';
import type { Database } from '@/types/database';
import type {
  ShippingQuoteOption,
  ShippingWeightLine,
  ShippingWeightSummary,
} from '@/types/shipping';

export interface VariantDimensionRecord {
  id: string;
  product_id: string;
  product_name: string;
  length_cm: number;
  width_cm: number;
  height_cm: number;
  weight_gram: number;
  price: number;
  stock: number;
  is_active: boolean;
}

export interface ItemCargoWeightResult {
  rawActualWeightKg: number;
  rawVolumetricWeightKg: number;
  actualWeightKg: number;
  volumetricWeightKg: number;
  unitChargeableWeightKg: number;
  lineChargeableWeightKg: number;
}

interface MatrixCargoService {
  code: string;
  provider: string;
  serviceName: string;
  description: string;
  ratePerKg: number;
  minWeightKg: number;
  etdByTier: Record<CargoTier, string>;
  jabodetabekBandungOnly?: boolean;
  isInstantCargo?: boolean;
}

const KOMERCE_DOMESTIC_COST_URL =
  'https://rajaongkir.komerce.id/api/v1/calculate/domestic-cost';
const DEFAULT_ORIGIN_CITY_ID = '152'; // Jakarta Selatan (Gudang Pusat RUMA)

const JABODETABEK_BANDUNG_CITY_IDS = new Set([
  '152', // Jakarta Selatan
  '153', // Jakarta Pusat
  '151', // Jakarta Barat
  '154', // Jakarta Timur
  '155', // Jakarta Utara
  '455', // Kota Tangerang
  '457', // Kota Tangerang Selatan
  '55', // Kota Bekasi
  '115', // Kota Depok
  '79', // Kota Bogor
  '23', // Kota Bandung
]);

const MATRIX_CARGO_SERVICES: readonly MatrixCargoService[] = [
  {
    code: 'ruma_cargo_eco',
    provider: 'RUMA Kargo Ekonomis',
    serviceName: 'Kargo Darat Konsolidasi',
    description:
      'Tarif hemat armada konsolidasi RUMA dengan packing peti kayu pelindung standar.',
    ratePerKg: 3000,
    minWeightKg: 10,
    etdByTier: {
      tier1: '4–6 hari',
      tier2: '5–8 hari',
      tier3: '7–12 hari',
    },
  },
  {
    code: 'jne_trucking',
    provider: 'JNE Trucking (JTR)',
    serviceName: 'Kargo Reguler Darat',
    description:
      'Armada truk box resmi JNE untuk furnitur besar lengkap dengan proteksi peti kayu.',
    ratePerKg: 3500,
    minWeightKg: 10,
    etdByTier: {
      tier1: '3–5 hari',
      tier2: '4–7 hari',
      tier3: '6–10 hari',
    },
  },
  {
    code: 'sicepat_gokil',
    provider: 'SiCepat Gokil',
    serviceName: 'Kargo Prioritas Door-to-Door',
    description:
      'Prioritas muatan antar kota besar dengan jadwal penjemputan dan checkpoint reguler.',
    ratePerKg: 4200,
    minWeightKg: 10,
    etdByTier: {
      tier1: '1–3 hari',
      tier2: '2–4 hari',
      tier3: '3–6 hari',
    },
  },
  {
    code: 'lalamove_instant',
    provider: 'Lalamove Truck & Van',
    serviceName: 'Instant Cargo Same-Day',
    description:
      'Armada van blindbox khusus wilayah Jabodetabek & Bandung langsung tiba di hari yang sama.',
    ratePerKg: 7500,
    minWeightKg: 15,
    etdByTier: {
      tier1: 'Hari ini (3–5 jam)',
      tier2: 'Hari ini (3–5 jam)',
      tier3: 'Hari ini (3–5 jam)',
    },
    jabodetabekBandungOnly: true,
    isInstantCargo: true,
  },
];

const komerceResponseSchema = z.object({
  data: z.array(
    z.object({
      name: z.string().min(1),
      code: z.string().min(1),
      service: z.string().min(1),
      description: z.string().optional().default(''),
      cost: z.number().finite().positive(),
      etd: z.string().optional().default('2–5 hari'),
    })
  ),
});

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Authoritative volumetric cargo formula (AGENTS.md Section 3.1):
 * `Math.ceil(Math.max(weight_gram / 1000, (length_cm * width_cm * height_cm) / 4000)) * quantity`
 */
export function calculateItemCargoWeight(
  dims: Pick<
    VariantDimensionRecord,
    'length_cm' | 'width_cm' | 'height_cm' | 'weight_gram'
  >,
  quantity: number
): ItemCargoWeightResult {
  const rawActualWeightKg = dims.weight_gram / 1000;
  const rawVolumetricWeightKg =
    (dims.length_cm * dims.width_cm * dims.height_cm) / 4000;
  const unitChargeableWeightKg = Math.ceil(
    Math.max(rawActualWeightKg, rawVolumetricWeightKg)
  );
  const lineChargeableWeightKg = unitChargeableWeightKg * quantity;

  return {
    rawActualWeightKg,
    rawVolumetricWeightKg,
    actualWeightKg: roundToOneDecimal(rawActualWeightKg),
    volumetricWeightKg: roundToOneDecimal(rawVolumetricWeightKg),
    unitChargeableWeightKg,
    lineChargeableWeightKg,
  };
}

export function computeWeightSummary(
  variants: Map<
    string,
    Pick<
      VariantDimensionRecord,
      'length_cm' | 'width_cm' | 'height_cm' | 'weight_gram'
    >
  >,
  items: { variant_id: string; quantity: number }[]
): ShippingWeightSummary {
  const lines: ShippingWeightLine[] = [];
  let rawActualTotal = 0;
  let rawVolumetricTotal = 0;
  let totalChargeableWeightKg = 0;

  for (const item of items) {
    const variant = variants.get(item.variant_id);
    if (!variant) {
      throw new Error(`Missing variant dimensions for ${item.variant_id}`);
    }

    const calc = calculateItemCargoWeight(variant, item.quantity);
    rawActualTotal += calc.rawActualWeightKg * item.quantity;
    rawVolumetricTotal += calc.rawVolumetricWeightKg * item.quantity;
    totalChargeableWeightKg += calc.lineChargeableWeightKg;

    lines.push({
      variantId: item.variant_id,
      quantity: item.quantity,
      actualWeightKg: calc.actualWeightKg,
      volumetricWeightKg: calc.volumetricWeightKg,
      unitChargeableWeightKg: calc.unitChargeableWeightKg,
      lineChargeableWeightKg: calc.lineChargeableWeightKg,
    });
  }

  return {
    lines,
    totalActualWeightKg: roundToOneDecimal(rawActualTotal),
    totalVolumetricWeightKg: roundToOneDecimal(rawVolumetricTotal),
    totalChargeableWeightKg,
  };
}

export async function loadVariantDimensions(
  supabase: SupabaseClient<Database>,
  variantIds: string[]
): Promise<Map<string, VariantDimensionRecord>> {
  const uniqueIds = Array.from(new Set(variantIds));
  if (uniqueIds.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase
    .from('product_variants')
    .select(
      `
      id,
      product_id,
      length_cm,
      width_cm,
      height_cm,
      weight_gram,
      price,
      stock,
      products (
        name,
        is_active
      )
    `
    )
    .in('id', uniqueIds);

  if (error) {
    throw new Error(`Failed loading variant dimensions: ${error.message}`);
  }

  const map = new Map<string, VariantDimensionRecord>();
  for (const row of data ?? []) {
    const product = Array.isArray(row.products)
      ? row.products[0]
      : row.products;
    if (!product || !product.is_active) continue;

    map.set(row.id, {
      id: row.id,
      product_id: row.product_id,
      product_name: product.name,
      length_cm: row.length_cm,
      width_cm: row.width_cm,
      height_cm: row.height_cm,
      weight_gram: row.weight_gram,
      price: row.price,
      stock: row.stock,
      is_active: product.is_active,
    });
  }

  return map;
}

export function buildMatrixShippingQuotes(
  city: ShippingCityOption,
  weight: Pick<ShippingWeightSummary, 'totalChargeableWeightKg'>
): ShippingQuoteOption[] {
  const isInstantEligible = JABODETABEK_BANDUNG_CITY_IDS.has(city.cityId);

  return MATRIX_CARGO_SERVICES.filter(
    (service) => !service.jabodetabekBandungOnly || isInstantEligible
  ).map((service) => {
    const billedWeightKg = Math.max(
      service.minWeightKg,
      Math.max(1, weight.totalChargeableWeightKg)
    );
    const rawCost = billedWeightKg * service.ratePerKg * city.multiplier;
    const cost = Math.ceil(rawCost / 1000) * 1000;

    return {
      code: service.code,
      provider: service.provider,
      serviceName: service.serviceName,
      description: service.description,
      etd: service.etdByTier[city.tier],
      cost,
      billedWeightKg,
      source: 'matrix',
      ...(service.isInstantCargo ? { isInstantCargo: true } : {}),
    };
  });
}

async function fetchRajaOngkirQuotes(
  city: ShippingCityOption,
  weight: Pick<ShippingWeightSummary, 'totalChargeableWeightKg'>
): Promise<ShippingQuoteOption[] | null> {
  const apiKey = process.env.RAJAONGKIR_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const originCityId =
    process.env.RAJAONGKIR_ORIGIN_CITY_ID?.trim() || DEFAULT_ORIGIN_CITY_ID;
  const billedWeightKg = Math.max(10, weight.totalChargeableWeightKg);
  const weightGrams = Math.max(1000, billedWeightKg * 1000);

  try {
    const body = new URLSearchParams({
      origin: originCityId,
      destination: city.cityId,
      weight: String(weightGrams),
      courier: 'jne:sicepat:jnt',
    });

    const response = await fetch(KOMERCE_DOMESTIC_COST_URL, {
      method: 'POST',
      headers: {
        key: apiKey,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: body.toString(),
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      console.warn(
        `[shipping] RajaOngkir/Komerce HTTP ${response.status}; falling back to cargo matrix.`
      );
      return null;
    }

    const json: unknown = await response.json();
    const parsed = komerceResponseSchema.safeParse(json);
    if (!parsed.success || parsed.data.data.length === 0) {
      console.warn(
        '[shipping] RajaOngkir/Komerce payload empty or invalid; falling back to cargo matrix.'
      );
      return null;
    }

    const seenCodes = new Set<string>();
    const options: ShippingQuoteOption[] = [];

    for (const entry of parsed.data.data) {
      const normalizedCourier = entry.code
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_');
      const normalizedService = entry.service
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_');
      const code = `ro_${normalizedCourier}_${normalizedService}`.slice(0, 64);

      if (seenCodes.has(code)) continue;
      seenCodes.add(code);

      options.push({
        code,
        provider: entry.name,
        serviceName: entry.service,
        description:
          entry.description ||
          `Layanan pengiriman ${entry.name} (${entry.service}).`,
        etd: entry.etd || '2–5 hari',
        cost: Math.round(entry.cost),
        billedWeightKg,
        source: 'rajaongkir',
      });
    }

    if (options.length === 0) {
      return null;
    }

    return options.sort((a, b) => a.cost - b.cost);
  } catch (err) {
    console.warn(
      '[shipping] RajaOngkir/Komerce request failed; falling back to cargo matrix:',
      err instanceof Error ? err.message : 'unknown error'
    );
    return null;
  }
}

export async function getShippingQuotes(
  city: ShippingCityOption,
  weight: Pick<ShippingWeightSummary, 'totalChargeableWeightKg'>
): Promise<ShippingQuoteOption[]> {
  const liveQuotes = await fetchRajaOngkirQuotes(city, weight);
  if (liveQuotes && liveQuotes.length > 0) {
    return liveQuotes;
  }
  return buildMatrixShippingQuotes(city, weight);
}

export async function resolveShippingQuote(
  city: ShippingCityOption,
  weight: Pick<ShippingWeightSummary, 'totalChargeableWeightKg'>,
  courierCode: string
): Promise<ShippingQuoteOption | null> {
  const quotes = await getShippingQuotes(city, weight);
  return quotes.find((option) => option.code === courierCode) ?? null;
}

export function formatCourierDisplayLabel(option: ShippingQuoteOption): string {
  return `${option.provider} · ${option.serviceName}`;
}
