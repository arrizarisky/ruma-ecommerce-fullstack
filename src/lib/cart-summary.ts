import {
  EMPTY_CART_SUMMARY,
  type CartItemWithDetails,
  type CartSummary,
} from '@/types/cart';

export function computeCartSummary(items: CartItemWithDetails[]): CartSummary {
  if (items.length === 0) {
    return EMPTY_CART_SUMMARY;
  }

  let itemCount = 0;
  let subtotal = 0;
  let assemblyTotal = 0;
  let totalActualWeightKg = 0;
  let totalVolumetricWeightKg = 0;
  let totalChargeableWeightKg = 0;

  for (const item of items) {
    itemCount += item.quantity;
    subtotal += item.lineSubtotal;
    assemblyTotal += item.lineAssemblyFee;
    totalActualWeightKg += item.actualWeightKg * item.quantity;
    totalVolumetricWeightKg += item.volumetricWeightKg * item.quantity;
    totalChargeableWeightKg += item.lineChargeableWeightKg;
  }

  return {
    itemCount,
    uniqueCount: items.length,
    subtotal,
    assemblyTotal,
    estimatedTotalBeforeShipping: subtotal + assemblyTotal,
    totalActualWeightKg: Math.round(totalActualWeightKg * 10) / 10,
    totalVolumetricWeightKg: Math.round(totalVolumetricWeightKg * 10) / 10,
    totalChargeableWeightKg,
  };
}
