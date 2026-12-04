import 'server-only';
import { createClient } from '@/lib/supabase/server';
import {
  EMPTY_CART_SUMMARY,
  type CartItemWithDetails,
  type CartPayload,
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

export async function getUserCartWithSummary(
  userId: string
): Promise<CartPayload> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('cart_items')
    .select(
      `
      id,
      user_id,
      variant_id,
      quantity,
      include_assembly,
      updated_at,
      product_variants (
        id,
        product_id,
        sku,
        color_name,
        color_hex,
        material_name,
        length_cm,
        width_cm,
        height_cm,
        weight_gram,
        price,
        stock,
        image_url,
        products (
          id,
          name,
          slug,
          is_space_saver,
          assembly_available,
          assembly_fee,
          assembly_difficulty,
          is_active,
          categories (
            name
          )
        )
      )
    `
    )
    .eq('user_id', userId)
    .order('id', { ascending: true });

  if (error) {
    console.error('[queries/cart] Failed loading cart items:', error.message);
    return { items: [], summary: EMPTY_CART_SUMMARY };
  }

  const items: CartItemWithDetails[] = [];

  for (const row of data ?? []) {
    if (row.user_id !== userId) continue;

    const variant = Array.isArray(row.product_variants)
      ? row.product_variants[0]
      : row.product_variants;
    if (!variant) continue;

    const product = Array.isArray(variant.products)
      ? variant.products[0]
      : variant.products;
    if (!product || !product.is_active) continue;

    const category = Array.isArray(product.categories)
      ? product.categories[0]
      : product.categories;

    const actualWeightKg = variant.weight_gram / 1000;
    const volumetricWeightKg =
      (variant.length_cm * variant.width_cm * variant.height_cm) / 4000;
    const unitChargeableWeightKg = Math.ceil(
      Math.max(actualWeightKg, volumetricWeightKg)
    );
    const lineChargeableWeightKg = unitChargeableWeightKg * row.quantity;
    const effectiveAssembly =
      Boolean(row.include_assembly) && Boolean(product.assembly_available);
    const lineSubtotal = variant.price * row.quantity;
    const lineAssemblyFee = effectiveAssembly
      ? product.assembly_fee * row.quantity
      : 0;

    items.push({
      id: row.id,
      variantId: variant.id,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      categoryName: category?.name ?? 'Furnitur',
      isSpaceSaver: product.is_space_saver,
      assemblyAvailable: product.assembly_available,
      assemblyFee: product.assembly_fee,
      assemblyDifficulty: product.assembly_difficulty,
      sku: variant.sku,
      colorName: variant.color_name,
      colorHex: variant.color_hex,
      materialName: variant.material_name,
      lengthCm: variant.length_cm,
      widthCm: variant.width_cm,
      heightCm: variant.height_cm,
      weightGram: variant.weight_gram,
      price: variant.price,
      stock: variant.stock,
      imageUrl: variant.image_url,
      quantity: row.quantity,
      includeAssembly: effectiveAssembly,
      actualWeightKg: Math.round(actualWeightKg * 10) / 10,
      volumetricWeightKg: Math.round(volumetricWeightKg * 10) / 10,
      unitChargeableWeightKg,
      lineChargeableWeightKg,
      lineSubtotal,
      lineAssemblyFee,
      updatedAt: row.updated_at,
    });
  }

  return {
    items,
    summary: computeCartSummary(items),
  };
}
