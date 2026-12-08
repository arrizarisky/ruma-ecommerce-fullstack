import 'server-only';
import { decryptPII } from '@/lib/crypto';
import { extractInstallmentTermFromPayload } from '@/lib/midtrans';
import { createClient } from '@/lib/supabase/server';
import type {
  AccountOrderItemSummary,
  AccountOrderSummary,
  AccountWarrantyClaimSummary,
  ShippingAddressSnapshot,
  UserAddressDTO,
  UserProfileDTO,
} from '@/types/account';
import type { Tables } from '@/types/database';

type AddressRow = Tables<'user_addresses'>;

function decryptPIISafe(payload: string | null, contextLabel: string): string | null {
  if (!payload) return null;
  try {
    return decryptPII(payload);
  } catch (err) {
    console.error(`[queries/account] Failed decrypting ${contextLabel}:`, err);
    return null;
  }
}

export function mapAddressRow(row: AddressRow): UserAddressDTO {
  const decryptedPhone = decryptPIISafe(row.phone_encrypted, `address.phone(${row.id})`);
  const decryptedAddress = decryptPIISafe(
    row.address_encrypted,
    `address.text(${row.id})`
  );

  return {
    id: row.id,
    label: row.label,
    recipientName: row.recipient_name,
    phone: decryptedPhone ?? '',
    address: decryptedAddress ?? '',
    cityId: row.city_id,
    cityName: row.city_name,
    provinceName: row.province_name,
    postalCode: row.postal_code,
    isDefault: row.is_default,
    createdAt: row.created_at,
  };
}

export function parseShippingAddressSnapshot(
  encrypted: string | null,
  fallbackCityName: string
): ShippingAddressSnapshot | null {
  const decrypted = decryptPIISafe(encrypted, 'orders.shipping_address_encrypted');
  if (!decrypted) return null;

  try {
    const parsed: unknown = JSON.parse(decrypted);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      const pickStr = (...keys: string[]) => {
        for (const k of keys) {
          const val = obj[k];
          if (typeof val === 'string' && val.trim().length > 0) {
            return val.trim();
          }
        }
        return '';
      };

      const recipientName = pickStr('recipientName', 'recipient_name', 'fullName');
      const phone = pickStr('phone', 'phoneNumber');
      const address = pickStr('address', 'fullAddress');
      const cityName = pickStr('cityName', 'city_name', 'city') || fallbackCityName;
      const provinceName = pickStr('provinceName', 'province_name');
      const postalCode = pickStr('postalCode', 'postal_code');
      const label = pickStr('label');
      const cityId = pickStr('cityId', 'city_id');

      if (recipientName || address || phone) {
        return {
          ...(label ? { label } : {}),
          ...(cityId ? { cityId } : {}),
          recipientName,
          phone,
          address,
          cityName,
          provinceName,
          postalCode,
        };
      }
    }
  } catch {
    // Plaintext address fallback when snapshot was stored as raw text
  }

  return {
    recipientName: '',
    phone: '',
    address: decrypted,
    cityName: fallbackCityName,
    provinceName: '',
    postalCode: '',
  };
}

export async function getUserProfile(
  userId: string,
  email: string
): Promise<UserProfileDTO | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, phone_encrypted, avatar_url, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('[queries/account] Failed loading profile:', error.message);
    return null;
  }

  if (!data || data.id !== userId) {
    return null;
  }

  return {
    id: data.id,
    email,
    fullName: data.full_name,
    role: data.role,
    phone: decryptPIISafe(data.phone_encrypted, `profile.phone(${data.id})`),
    avatarUrl: data.avatar_url,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function getUserAddresses(userId: string): Promise<UserAddressDTO[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('user_addresses')
    .select(
      'id, user_id, label, recipient_name, phone_encrypted, address_encrypted, city_id, city_name, province_name, postal_code, is_default, created_at'
    )
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[queries/account] Failed loading addresses:', error.message);
    return [];
  }

  return (data ?? [])
    .filter((row) => row.user_id === userId)
    .map(mapAddressRow);
}

export async function getUserOrdersSummary(
  userId: string
): Promise<AccountOrderSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      order_code,
      user_id,
      status,
      subtotal,
      assembly_total,
      shipping_cost,
      promo_code,
      discount_amount,
      grand_total,
      shipping_address_encrypted,
      shipping_city_name,
      courier_service,
      created_at,
      order_items (
        id,
        product_id,
        variant_id,
        product_name_snapshot,
        variant_label_snapshot,
        unit_price_snapshot,
        quantity,
        include_assembly,
        assembly_fee_snapshot,
        product_variants (
          image_url,
          products (
            slug
          )
        )
      ),
      payments (
        payment_type,
        transaction_status,
        snap_redirect_url,
        raw_webhook_payload
      ),
      shipments (
        id,
        tracking_number,
        current_status,
        estimated_delivery,
        created_at
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[queries/account] Failed loading orders:', error.message);
    return [];
  }

  return (data ?? [])
    .filter((row) => row.user_id === userId)
    .map((row) => {
      const items: AccountOrderItemSummary[] = (row.order_items ?? []).map(
        (item) => {
          const variantObj = Array.isArray(item.product_variants)
            ? item.product_variants[0]
            : item.product_variants;
          const productObj = variantObj?.products
            ? Array.isArray(variantObj.products)
              ? variantObj.products[0]
              : variantObj.products
            : null;

          return {
            id: item.id,
            productId: item.product_id,
            variantId: item.variant_id,
            productName: item.product_name_snapshot,
            productSlug: productObj?.slug ?? null,
            variantLabel: item.variant_label_snapshot,
            imageUrl: variantObj?.image_url ?? null,
            unitPrice: item.unit_price_snapshot,
            quantity: item.quantity,
            includeAssembly: item.include_assembly,
            assemblyFee: item.assembly_fee_snapshot,
          };
        }
      );

      const paymentObj = Array.isArray(row.payments)
        ? row.payments[0]
        : row.payments;
      const shipmentsList = [...(row.shipments ?? [])].sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
      const latestShipment = shipmentsList[0] ?? null;

      return {
        id: row.id,
        orderCode: row.order_code,
        status: row.status,
        subtotal: row.subtotal,
        assemblyTotal: row.assembly_total,
        shippingCost: row.shipping_cost,
        promoCode: row.promo_code ?? null,
        discountAmount: row.discount_amount ?? 0,
        grandTotal: row.grand_total,
        shippingCityName: row.shipping_city_name,
        shippingAddressSnapshot: parseShippingAddressSnapshot(
          row.shipping_address_encrypted,
          row.shipping_city_name
        ),
        courierService: row.courier_service,
        paymentType: paymentObj?.payment_type ?? null,
        paymentStatus: paymentObj?.transaction_status ?? null,
        installmentTerm: extractInstallmentTermFromPayload(
          paymentObj?.raw_webhook_payload
        ),
        snapRedirectUrl: paymentObj?.snap_redirect_url ?? null,
        shipmentCount: shipmentsList.length,
        latestTrackingNumber: latestShipment?.tracking_number ?? null,
        latestShipmentStatus: latestShipment?.current_status ?? null,
        estimatedDelivery: latestShipment?.estimated_delivery ?? null,
        createdAt: row.created_at,
        items,
      };
    });
}

export async function getUserWarrantyClaims(
  userId: string
): Promise<AccountWarrantyClaimSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('warranty_claims')
    .select(
      `
      id,
      order_id,
      user_id,
      claim_type,
      reason,
      unboxing_video_url,
      status,
      admin_notes,
      created_at,
      updated_at,
      orders (
        order_code
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[queries/account] Failed loading claims:', error.message);
    return [];
  }

  return (data ?? [])
    .filter((row) => row.user_id === userId)
    .map((row) => {
      const orderObj = Array.isArray(row.orders) ? row.orders[0] : row.orders;
      return {
        id: row.id,
        orderId: row.order_id,
        orderCode: orderObj?.order_code ?? '—',
        claimType: row.claim_type,
        reason: row.reason,
        status: row.status,
        adminNotes: row.admin_notes,
        hasEvidenceVideo: Boolean(
          row.unboxing_video_url && row.unboxing_video_url.trim().length > 0
        ),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });
}
