import type { CargoTier } from '@/lib/constants/cities';

export type ShippingQuoteSource = 'matrix' | 'rajaongkir';

export interface ShippingQuoteOption {
  code: string;
  provider: string;
  serviceName: string;
  description: string;
  etd: string;
  cost: number;
  billedWeightKg: number;
  source: ShippingQuoteSource;
  isInstantCargo?: boolean;
}

export interface ShippingWeightLine {
  variantId: string;
  quantity: number;
  actualWeightKg: number;
  volumetricWeightKg: number;
  unitChargeableWeightKg: number;
  lineChargeableWeightKg: number;
}

export interface ShippingWeightSummary {
  lines: ShippingWeightLine[];
  totalActualWeightKg: number;
  totalVolumetricWeightKg: number;
  totalChargeableWeightKg: number;
}

export interface ShippingDestinationInfo {
  cityId: string;
  cityName: string;
  provinceName: string;
  tier: CargoTier;
}

export interface ShippingCalculationResult {
  destination: ShippingDestinationInfo;
  weight: ShippingWeightSummary;
  options: ShippingQuoteOption[];
}
