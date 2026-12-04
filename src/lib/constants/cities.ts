export type CargoTier = 'tier1' | 'tier2' | 'tier3';

export interface ShippingCityOption {
  cityId: string;
  cityName: string;
  provinceName: string;
  tier: CargoTier;
  multiplier: number;
}

/**
 * Authoritative domestic cargo destination catalog used by Address Book (Fase 3A)
 * and server-side volumetric cargo calculation (Fase 3B).
 */
export const SHIPPING_CITIES: readonly ShippingCityOption[] = [
  {
    cityId: '152',
    cityName: 'Jakarta Selatan',
    provinceName: 'DKI Jakarta',
    tier: 'tier1',
    multiplier: 1.0,
  },
  {
    cityId: '153',
    cityName: 'Jakarta Pusat',
    provinceName: 'DKI Jakarta',
    tier: 'tier1',
    multiplier: 1.0,
  },
  {
    cityId: '151',
    cityName: 'Jakarta Barat',
    provinceName: 'DKI Jakarta',
    tier: 'tier1',
    multiplier: 1.0,
  },
  {
    cityId: '154',
    cityName: 'Jakarta Timur',
    provinceName: 'DKI Jakarta',
    tier: 'tier1',
    multiplier: 1.0,
  },
  {
    cityId: '155',
    cityName: 'Jakarta Utara',
    provinceName: 'DKI Jakarta',
    tier: 'tier1',
    multiplier: 1.0,
  },
  {
    cityId: '455',
    cityName: 'Kota Tangerang',
    provinceName: 'Banten',
    tier: 'tier1',
    multiplier: 1.05,
  },
  {
    cityId: '457',
    cityName: 'Kota Tangerang Selatan',
    provinceName: 'Banten',
    tier: 'tier1',
    multiplier: 1.05,
  },
  {
    cityId: '55',
    cityName: 'Kota Bekasi',
    provinceName: 'Jawa Barat',
    tier: 'tier1',
    multiplier: 1.05,
  },
  {
    cityId: '115',
    cityName: 'Kota Depok',
    provinceName: 'Jawa Barat',
    tier: 'tier1',
    multiplier: 1.05,
  },
  {
    cityId: '79',
    cityName: 'Kota Bogor',
    provinceName: 'Jawa Barat',
    tier: 'tier1',
    multiplier: 1.1,
  },
  {
    cityId: '23',
    cityName: 'Kota Bandung',
    provinceName: 'Jawa Barat',
    tier: 'tier1',
    multiplier: 1.15,
  },
  {
    cityId: '444',
    cityName: 'Kota Surabaya',
    provinceName: 'Jawa Timur',
    tier: 'tier1',
    multiplier: 1.25,
  },
  {
    cityId: '399',
    cityName: 'Kota Semarang',
    provinceName: 'Jawa Tengah',
    tier: 'tier2',
    multiplier: 1.2,
  },
  {
    cityId: '501',
    cityName: 'Kota Yogyakarta',
    provinceName: 'DI Yogyakarta',
    tier: 'tier2',
    multiplier: 1.2,
  },
  {
    cityId: '445',
    cityName: 'Kota Surakarta (Solo)',
    provinceName: 'Jawa Tengah',
    tier: 'tier2',
    multiplier: 1.25,
  },
  {
    cityId: '256',
    cityName: 'Kota Malang',
    provinceName: 'Jawa Timur',
    tier: 'tier2',
    multiplier: 1.3,
  },
  {
    cityId: '114',
    cityName: 'Kota Denpasar',
    provinceName: 'Bali',
    tier: 'tier2',
    multiplier: 1.5,
  },
  {
    cityId: '278',
    cityName: 'Kota Medan',
    provinceName: 'Sumatera Utara',
    tier: 'tier2',
    multiplier: 1.6,
  },
  {
    cityId: '327',
    cityName: 'Kota Palembang',
    provinceName: 'Sumatera Selatan',
    tier: 'tier2',
    multiplier: 1.45,
  },
  {
    cityId: '254',
    cityName: 'Kota Makassar',
    provinceName: 'Sulawesi Selatan',
    tier: 'tier3',
    multiplier: 1.75,
  },
  {
    cityId: '19',
    cityName: 'Kota Balikpapan',
    provinceName: 'Kalimantan Timur',
    tier: 'tier3',
    multiplier: 1.8,
  },
] as const;

const CITY_BY_ID = new Map<string, ShippingCityOption>(
  SHIPPING_CITIES.map((city) => [city.cityId, city])
);

export function findShippingCityById(
  cityId: string
): ShippingCityOption | undefined {
  return CITY_BY_ID.get(cityId.trim());
}
