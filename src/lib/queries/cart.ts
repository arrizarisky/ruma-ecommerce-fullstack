import 'server-only';
import type { BuyNowItem } from '@/lib/buy-now';
import { computeCartSummary } from '@/lib/cart-summary';
import { calculateItemCargoWeight } from '@/lib/shipping';
import { createClient } from '@/lib/supabase/server';
import {
  EMPTY_CART_SUMMARY,
  type CartItemWithDetails,
  type CartPayload,
} from '@/types/cart';

export { computeCartSummary };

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

    const cargoWeight = calculateItemCargoWeight(variant, row.quantity);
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
      actualWeightKg: cargoWeight.actualWeightKg,
      volumetricWeightKg: cargoWeight.volumetricWeightKg,
      unitChargeableWeightKg: cargoWeight.unitChargeableWeightKg,
      lineChargeableWeightKg: cargoWeight.lineChargeableWeightKg,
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

export async function getDirectBuyNowPayload(
  requestedItems: BuyNowItem[]
): Promise<CartPayload> {
  if (requestedItems.length === 0) {
    return { items: [], summary: EMPTY_CART_SUMMARY };
  }

  const supabase = await createClient();
  const variantIds = Array.from(
    new Set(requestedItems.map((item) => item.variantId))
  );

  const { data, error } = await supabase
    .from('product_variants')
    .select(
      `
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
    `
    )
    .in('id', variantIds);

  if (error) {
    console.error('[queries/cart] Failed loading direct buy-now items:', error.message);
    return { items: [], summary: EMPTY_CART_SUMMARY };
  }

  const variantMap = new Map((data ?? []).map((row) => [row.id, row]));
  const items: CartItemWithDetails[] = [];
  const nowIso = new Date().toISOString();

  for (const requested of requestedItems) {
    const variant = variantMap.get(requested.variantId);
    if (!variant) continue;

    const product = Array.isArray(variant.products)
      ? variant.products[0]
      : variant.products;
    if (!product || !product.is_active) continue;

    const category = Array.isArray(product.categories)
      ? product.categories[0]
      : product.categories;

    const cargoWeight = calculateItemCargoWeight(variant, requested.quantity);
    const effectiveAssembly =
      Boolean(requested.includeAssembly) && Boolean(product.assembly_available);
    const lineSubtotal = variant.price * requested.quantity;
    const lineAssemblyFee = effectiveAssembly
      ? product.assembly_fee * requested.quantity
      : 0;

    items.push({
      id: `buy-now-${variant.id}`,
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
      quantity: requested.quantity,
      includeAssembly: effectiveAssembly,
      actualWeightKg: cargoWeight.actualWeightKg,
      volumetricWeightKg: cargoWeight.volumetricWeightKg,
      unitChargeableWeightKg: cargoWeight.unitChargeableWeightKg,
      lineChargeableWeightKg: cargoWeight.lineChargeableWeightKg,
      lineSubtotal,
      lineAssemblyFee,
      updatedAt: nowIso,
    });
  }

  return {
    items,
    summary: computeCartSummary(items),
  };
}
