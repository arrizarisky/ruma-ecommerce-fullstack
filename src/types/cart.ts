export interface CartItemWithDetails {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  categoryName: string;
  isSpaceSaver: boolean;
  assemblyAvailable: boolean;
  assemblyFee: number;
  assemblyDifficulty: string | null;
  sku: string;
  colorName: string;
  colorHex: string;
  materialName: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightGram: number;
  price: number;
  stock: number;
  imageUrl: string;
  quantity: number;
  includeAssembly: boolean;
  actualWeightKg: number;
  volumetricWeightKg: number;
  unitChargeableWeightKg: number;
  lineChargeableWeightKg: number;
  lineSubtotal: number;
  lineAssemblyFee: number;
  updatedAt: string;
}

export interface CartSummary {
  itemCount: number;
  uniqueCount: number;
  subtotal: number;
  assemblyTotal: number;
  estimatedTotalBeforeShipping: number;
  totalActualWeightKg: number;
  totalVolumetricWeightKg: number;
  totalChargeableWeightKg: number;
}

export interface CartPayload {
  items: CartItemWithDetails[];
  summary: CartSummary;
}

export const EMPTY_CART_SUMMARY: CartSummary = {
  itemCount: 0,
  uniqueCount: 0,
  subtotal: 0,
  assemblyTotal: 0,
  estimatedTotalBeforeShipping: 0,
  totalActualWeightKg: 0,
  totalVolumetricWeightKg: 0,
  totalChargeableWeightKg: 0,
};
