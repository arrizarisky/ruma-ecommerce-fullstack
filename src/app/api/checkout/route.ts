import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { findShippingCityById } from '@/lib/constants/cities';
import { decryptPII, encryptPII } from '@/lib/crypto';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import {
  buildSnapPayload,
  createSnapTransaction,
  generateOrderCode,
} from '@/lib/midtrans';
import { validatePromoCodeForUser } from '@/lib/promo';
import { enforceRateLimit, getClientIp } from '@/lib/ratelimit';
import {
  computeWeightSummary,
  formatCourierDisplayLabel,
  loadVariantDimensions,
  resolveShippingQuote,
} from '@/lib/shipping';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { checkoutBodySchema } from '@/lib/validators/checkout';
import type { ShippingAddressSnapshot } from '@/types/account';
import type { CheckoutSuccessResponse } from '@/types/checkout';

const atomicOrderResultSchema = z.object({
  order_id: z.uuid(),
  order_code: z.string().min(1),
  subtotal: z.number().int().nonnegative(),
  assembly_total: z.number().int().nonnegative(),
  shipping_cost: z.number().int().nonnegative(),
  promo_code: z.string().nullable().optional().default(null),
  discount_amount: z.number().int().nonnegative().optional().default(0),
  grand_total: z.number().int().nonnegative(),
});

const MAX_ORDER_CODE_RETRIES = 3;

function mapAtomicRpcError(message: string): {
  status: 400 | 409 | 500;
  error: string;
} {
  if (message.includes('Stok tidak mencukupi')) {
    return { status: 409, error: message };
  }
  if (message.includes('Produk atau varian tidak tersedia')) {
    return {
      status: 409,
      error: 'Salah satu produk atau varian sudah tidak tersedia.',
    };
  }
  if (
    message.includes('Kuota penggunaan kode promo') ||
    message.includes('Batas pemakaian kode promo')
  ) {
    return { status: 409, error: message };
  }
  if (
    message.includes('Kuantitas tidak valid') ||
    message.includes('Ongkir tidak valid') ||
    message.includes('Keranjang kosong') ||
    message.includes('Kode promo') ||
    message.includes('Masa berlaku kode promo') ||
    message.includes('Minimal belanja produk') ||
    message.includes('Total tagihan akhir tidak valid')
  ) {
    return { status: 400, error: message };
  }
  return {
    status: 500,
    error: 'Gagal membuat pesanan secara atomik. Silakan coba lagi.',
  };
}

export async function POST(request: NextRequest) {
  try {
    // 1. Sliding-window rate limit: 5 req/min per IP (single enforcement point)
    const ip = getClientIp(request);
    const rateResult = await enforceRateLimit('checkout', ip);
    if (!rateResult.success) {
      return NextResponse.json(
        {
          error:
            'Terlalu banyak percobaan checkout. Silakan tunggu sekitar 1 menit.',
        },
        { status: 429, headers: rateResult.headers }
      );
    }

    // 2. Verify authenticated user via HttpOnly session cookie
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          error:
            'Autentikasi diperlukan untuk menyelesaikan transaksi checkout.',
        },
        { status: 401, headers: rateResult.headers }
      );
    }

    // 3. Bounded JSON read + strict Zod validation (rejects price/total tampering)
    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 16_384 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status, headers: rateResult.headers }
      );
    }

    const parsed = checkoutBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data checkout tidak valid.',
        },
        { status: 400, headers: rateResult.headers }
      );
    }

    const { address_id, courier_service, promo_code, items, checkout_mode } =
      parsed.data;
    const isBuyNow = checkout_mode === 'buy_now';

    // 4. Load user's existing cart_items (used for cart sync validation or buy_now preservation)
    const { data: dbCartRows, error: cartFetchError } = await supabase
      .from('cart_items')
      .select('variant_id, quantity, include_assembly')
      .eq('user_id', user.id);

    if (cartFetchError) {
      console.error('[POST /api/checkout] Cart query error:', cartFetchError.message);
      return NextResponse.json(
        { error: 'Gagal memverifikasi isi keranjang belanja Anda.' },
        { status: 500, headers: rateResult.headers }
      );
    }

    const cartRows = dbCartRows ?? [];
    if (!isBuyNow) {
      const cartMap = new Map(cartRows.map((row) => [row.variant_id, row]));

      const isCartSynced =
        cartRows.length > 0 &&
        cartRows.length === items.length &&
        items.every((item) => {
          const dbRow = cartMap.get(item.variant_id);
          return Boolean(dbRow && dbRow.quantity === item.quantity);
        });

      if (!isCartSynced) {
        return NextResponse.json(
          {
            error:
              'Isi keranjang Anda telah berubah atau tidak sinkron. Silakan muat ulang halaman checkout.',
          },
          { status: 409, headers: rateResult.headers }
        );
      }
    }

    // 5. Verify address ownership via RLS, decrypt, build snapshot, re-encrypt with fresh IV
    const { data: addressRow, error: addressError } = await supabase
      .from('user_addresses')
      .select(
        'id, user_id, label, recipient_name, phone_encrypted, address_encrypted, city_id, city_name, province_name, postal_code'
      )
      .eq('id', address_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (addressError) {
      console.error(
        '[POST /api/checkout] Address lookup error:',
        addressError.message
      );
      return NextResponse.json(
        { error: 'Gagal memverifikasi alamat pengiriman.' },
        { status: 500, headers: rateResult.headers }
      );
    }

    if (!addressRow || addressRow.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Alamat pengiriman tidak ditemukan.' },
        { status: 404, headers: rateResult.headers }
      );
    }

    const city = findShippingCityById(addressRow.city_id);
    if (!city) {
      return NextResponse.json(
        {
          error:
            'Kota tujuan pada alamat ini belum didukung oleh layanan kargo kami.',
        },
        { status: 400, headers: rateResult.headers }
      );
    }

    let decryptedPhone: string;
    let decryptedAddress: string;
    try {
      decryptedPhone = decryptPII(addressRow.phone_encrypted);
      decryptedAddress = decryptPII(addressRow.address_encrypted);
    } catch (err) {
      console.error('[POST /api/checkout] Address decryption error:', err);
      return NextResponse.json(
        {
          error:
            'Alamat tersimpan tidak dapat diproses. Silakan perbarui alamat di Buku Alamat.',
        },
        { status: 500, headers: rateResult.headers }
      );
    }

    const addressSnapshot: ShippingAddressSnapshot = {
      label: addressRow.label,
      recipientName: addressRow.recipient_name,
      phone: decryptedPhone,
      address: decryptedAddress,
      cityId: city.cityId,
      cityName: city.cityName,
      provinceName: city.provinceName,
      postalCode: addressRow.postal_code,
    };
    const shippingAddressEncrypted = encryptPII(
      JSON.stringify(addressSnapshot)
    );

    // 6. Authoritative server-side volumetric weight & shipping cost calculation
    const variantsMap = await loadVariantDimensions(
      supabase,
      items.map((item) => item.variant_id)
    );

    for (const item of items) {
      const variant = variantsMap.get(item.variant_id);
      if (!variant) {
        return NextResponse.json(
          {
            error:
              'Salah satu varian furnitur sudah tidak aktif atau tidak ditemukan.',
          },
          { status: 409, headers: rateResult.headers }
        );
      }
      if (variant.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Stok tidak mencukupi untuk ${variant.product_name} (tersisa ${variant.stock} unit).`,
          },
          { status: 409, headers: rateResult.headers }
        );
      }
    }

    const weightSummary = computeWeightSummary(variantsMap, items);
    const selectedQuote = await resolveShippingQuote(
      city,
      weightSummary,
      courier_service
    );

    if (!selectedQuote) {
      return NextResponse.json(
        {
          error:
            'Layanan kurir kargo yang dipilih tidak tersedia untuk kota tujuan Anda.',
        },
        { status: 400, headers: rateResult.headers }
      );
    }

    const courierDisplayLabel = formatCourierDisplayLabel(selectedQuote);
    const authoritativeSubtotal = items.reduce((sum, item) => {
      const variant = variantsMap.get(item.variant_id);
      return sum + (variant ? variant.price * item.quantity : 0);
    }, 0);

    // Load customer display name for Midtrans customer_details
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();

    const admin = createAdminClient();
    const rawPromoCode = promo_code?.trim() ?? '';
    let validatedPromo: {
      code: string;
      title: string;
      discountAmount: number;
    } | null = null;

    if (rawPromoCode.length > 0) {
      const promoCheck = await validatePromoCodeForUser({
        supabase: admin,
        userId: user.id,
        userCreatedAt: user.created_at,
        code: rawPromoCode,
        subtotal: authoritativeSubtotal,
      });

      if (!promoCheck.ok) {
        return NextResponse.json(
          { error: promoCheck.error },
          { status: 400, headers: rateResult.headers }
        );
      }

      validatedPromo = {
        code: promoCheck.code,
        title: promoCheck.title,
        discountAmount: promoCheck.discountAmount,
      };
    }

    // 7. Execute atomic PostgreSQL stock deduction & order creation via service_role
    let rpcRaw: unknown = null;
    let lastRpcError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < MAX_ORDER_CODE_RETRIES; attempt += 1) {
      const candidateOrderCode = generateOrderCode();
      const { data, error } = await admin.rpc('create_order_atomic', {
        p_user_id: user.id,
        p_order_code: candidateOrderCode,
        p_shipping_cost: selectedQuote.cost,
        p_shipping_address_encrypted: shippingAddressEncrypted,
        p_shipping_city_name: city.cityName,
        p_courier_service: courierDisplayLabel,
        p_items: items,
        p_promo_code: validatedPromo?.code ?? null,
        p_discount_amount: validatedPromo?.discountAmount ?? 0,
      });

      if (!error) {
        rpcRaw = data;
        lastRpcError = null;
        break;
      }

      lastRpcError = { code: error.code, message: error.message };
      if (error.code === '23505') {
        continue;
      }
      break;
    }

    if (lastRpcError) {
      console.error(
        '[POST /api/checkout] create_order_atomic failed:',
        lastRpcError.message
      );
      const mapped = mapAtomicRpcError(lastRpcError.message);
      return NextResponse.json(
        { error: mapped.error },
        { status: mapped.status, headers: rateResult.headers }
      );
    }

    const rpcParsed = atomicOrderResultSchema.safeParse(rpcRaw);
    if (!rpcParsed.success) {
      console.error('[POST /api/checkout] Invalid RPC response shape');
      return NextResponse.json(
        { error: 'Gagal membaca hasil pembuatan pesanan.' },
        { status: 500, headers: rateResult.headers }
      );
    }

    const orderResult = rpcParsed.data;

    // Preserve existing cart_items when checkout_mode === 'buy_now'
    // (create_order_atomic clears cart_items by user_id; restore untouched cart rows immediately)
    if (isBuyNow && cartRows.length > 0) {
      const nowIso = new Date().toISOString();
      const { error: preserveCartErr } = await supabase
        .from('cart_items')
        .upsert(
          cartRows.map((row) => ({
            user_id: user.id,
            variant_id: row.variant_id,
            quantity: row.quantity,
            include_assembly: row.include_assembly,
            updated_at: nowIso,
          })),
          { onConflict: 'user_id,variant_id' }
        );

      if (preserveCartErr) {
        console.error(
          '[POST /api/checkout] Failed preserving cart_items in buy_now mode:',
          preserveCartErr.message
        );
      }
    }

    // 8. Fetch authoritative order_items snapshots & request Midtrans Snap token
    const { data: createdItems, error: orderItemsError } = await admin
      .from('order_items')
      .select(
        'variant_id, product_name_snapshot, variant_label_snapshot, unit_price_snapshot, quantity, include_assembly, assembly_fee_snapshot'
      )
      .eq('order_id', orderResult.order_id);

    if (orderItemsError || !createdItems) {
      console.error(
        '[POST /api/checkout] Failed reading created order_items:',
        orderItemsError?.message
      );
    }

    const snapPayload = buildSnapPayload({
      orderCode: orderResult.order_code,
      grandTotal: orderResult.grand_total,
      shippingCost: orderResult.shipping_cost,
      courierLabel: courierDisplayLabel,
      discountAmount: orderResult.discount_amount,
      promoCode: orderResult.promo_code,
      promoTitle: validatedPromo?.title ?? null,
      customerName:
        profileRow?.full_name?.trim() || addressRow.recipient_name,
      customerEmail: user.email,
      customerPhone: decryptedPhone,
      orderItems: createdItems ?? [],
    });

    let snapResult: { token: string; redirect_url: string };
    try {
      snapResult = await createSnapTransaction(snapPayload);
    } catch {
      // 9. Safe rollback: restore stock atomically and restore user's cart_items
      const { error: restoreErr } = await admin.rpc(
        'restore_order_stock_atomic',
        {
          p_order_id: orderResult.order_id,
        }
      );

      if (restoreErr) {
        console.error(
          '[POST /api/checkout] Rollback restore_order_stock_atomic failed:',
          restoreErr.message
        );
      }

      await admin
        .from('payments')
        .update({
          transaction_status: 'failure',
          updated_at: new Date().toISOString(),
        })
        .eq('order_id', orderResult.order_id);

      const nowIso = new Date().toISOString();
      const { error: cartRestoreErr } = await supabase
        .from('cart_items')
        .upsert(
          cartRows.map((row) => ({
            user_id: user.id,
            variant_id: row.variant_id,
            quantity: row.quantity,
            include_assembly: row.include_assembly,
            updated_at: nowIso,
          })),
          { onConflict: 'user_id,variant_id' }
        );

      if (cartRestoreErr) {
        console.error(
          '[POST /api/checkout] Best-effort cart restore failed:',
          cartRestoreErr.message
        );
      }

      return NextResponse.json(
        {
          error:
            'Layanan pembayaran Midtrans sedang tidak merespons. Stok dan keranjang Anda telah dipulihkan, silakan coba kembali.',
        },
        { status: 502, headers: rateResult.headers }
      );
    }

    // 10. Persist snap_token & snap_redirect_url without overriding transaction_status
    const { error: paymentUpdateError } = await admin
      .from('payments')
      .update({
        snap_token: snapResult.token,
        snap_redirect_url: snapResult.redirect_url,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderResult.order_id);

    if (paymentUpdateError) {
      console.error(
        '[POST /api/checkout] Failed updating snap_token on payments:',
        paymentUpdateError.message
      );
    }

    const responseBody: CheckoutSuccessResponse = {
      order_code: orderResult.order_code,
      snap_token: snapResult.token,
      snap_redirect_url: snapResult.redirect_url,
      totals: {
        subtotal: orderResult.subtotal,
        assembly_total: orderResult.assembly_total,
        shipping_cost: orderResult.shipping_cost,
        discount_amount: orderResult.discount_amount,
        promo_code: orderResult.promo_code,
        grand_total: orderResult.grand_total,
      },
    };

    return NextResponse.json(responseBody, {
      status: 201,
      headers: rateResult.headers,
    });
  } catch (err) {
    console.error('[POST /api/checkout] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses checkout.' },
      { status: 500 }
    );
  }
}
