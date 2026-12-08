import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { validatePromoCodeForUser } from '../src/lib/promo';
import type { Database } from '../src/types/database';

function extractCookieHeader(response: Response): string {
  const getSetCookie = (
    response.headers as unknown as { getSetCookie?: () => string[] }
  ).getSetCookie;
  const rawList =
    typeof getSetCookie === 'function'
      ? getSetCookie.call(response.headers)
      : response.headers.get('set-cookie')
        ? [response.headers.get('set-cookie') as string]
        : [];

  return rawList
    .map((entry) => entry.split(';')[0]?.trim())
    .filter((pair): pair is string => Boolean(pair))
    .join('; ');
}

async function loginAndGetCookie(
  baseUrl: string,
  email: string,
  password: string,
  ip = '198.51.100.77'
): Promise<string> {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify({ email, password }),
  });
  const cookie = extractCookieHeader(res);
  assert.equal(
    res.status,
    200,
    `Login failed for ${email}: HTTP ${res.status} ${await res.clone().text()}`
  );
  assert.ok(cookie.length > 0, `Expected HttpOnly cookies for ${email}`);
  return cookie;
}

async function sendSignedWebhook(
  baseUrl: string,
  secret: string,
  opts: {
    orderCode: string;
    grossAmount: number;
    transactionStatus: 'settlement' | 'expire';
  }
) {
  const statusCode = opts.transactionStatus === 'expire' ? '202' : '200';
  const grossAmountStr = `${opts.grossAmount}.00`;
  const sig = createHash('sha512')
    .update(
      `${opts.orderCode}${statusCode}${grossAmountStr}${secret}`,
      'utf8'
    )
    .digest('hex');

  const res = await fetch(`${baseUrl}/api/webhooks/midtrans`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transaction_time: '2026-12-09 00:30:00',
      transaction_status: opts.transactionStatus,
      transaction_id: `sim-promo-${Date.now()}`,
      status_message: 'midtrans promo e2e notification',
      status_code: statusCode,
      signature_key: sig,
      payment_type: 'bank_transfer',
      order_id: opts.orderCode,
      merchant_id: 'G-SIM',
      gross_amount: grossAmountStr,
      fraud_status: 'accept',
      currency: 'IDR',
    }),
  });

  assert.equal(
    res.status,
    200,
    `Webhook ${opts.transactionStatus} failed: HTTP ${res.status} ${await res.clone().text()}`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const urlFlagIdx = args.indexOf('--url');
  const baseUrl =
    urlFlagIdx !== -1 && args[urlFlagIdx + 1]
      ? args[urlFlagIdx + 1].replace(/\/+$/, '')
      : 'http://127.0.0.1:3000';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const midtransSecret =
    process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() ||
    process.env.MIDTRANS_SERVER_KEY?.trim();

  assert.ok(
    supabaseUrl && serviceRoleKey && midtransSecret,
    'Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or MIDTRANS_SERVER_KEY'
  );

  const adminDb = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const demoPassword = process.env.DEMO_TEST_PASSWORD ?? 'RumaDemo#2026';
  const adminCookie = await loginAndGetCookie(
    baseUrl,
    'admin@ruma.test',
    demoPassword,
    '198.51.100.71'
  );
  const existingCustomerCookie = await loginAndGetCookie(
    baseUrl,
    'customer@ruma.test',
    demoPassword,
    '198.51.100.72'
  );

  // Snapshot RUMA25 (or seed temporarily if renamed during manual testing)
  const { data: existingRuma25 } = await adminDb
    .from('promo_codes')
    .select('id, used_count')
    .eq('code', 'RUMA25')
    .maybeSingle();

  let ruma25Row = existingRuma25;
  let createdTempRuma25 = false;

  if (!ruma25Row) {
    const { data: insertedRuma25, error: insertRuma25Err } = await adminDb
      .from('promo_codes')
      .insert({
        code: 'RUMA25',
        title: 'Diskon Pengguna Baru 25%',
        description:
          'Potongan 25% khusus pesanan pertama dalam 30 hari sejak pendaftaran akun.',
        discount_type: 'percentage',
        discount_value: 25,
        max_discount_amount: null,
        min_purchase_amount: 0,
        usage_limit: null,
        per_user_limit: 1,
        new_user_only: true,
        is_active: true,
      })
      .select('id, used_count')
      .single();
    assert.ok(
      insertedRuma25 && !insertRuma25Err,
      `Failed inserting temp RUMA25: ${insertRuma25Err?.message}`
    );
    ruma25Row = insertedRuma25;
    createdTempRuma25 = true;
  }

  const { data: variantRow } = await adminDb
    .from('product_variants')
    .select('id, price, stock, products!inner(is_active)')
    .eq('products.is_active', true)
    .gte('stock', 5)
    .order('price', { ascending: false })
    .limit(1)
    .single();
  assert.ok(variantRow, 'Need at least 1 active variant with stock >= 5');

  const suffix = Date.now().toString(36).toUpperCase();
  const tempEmail = `promo-new-${suffix.toLowerCase()}@ruma.test`;
  const tempPassword = 'RumaPromoTest#2026';

  const { data: createdAuth, error: createAuthError } =
    await adminDb.auth.admin.createUser({
      email: tempEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: 'Pengguna Baru Promo' },
    });
  assert.ok(
    createdAuth.user && !createAuthError,
    `Failed creating temp user: ${createAuthError?.message}`
  );
  const tempUserId = createdAuth.user.id;

  let createdPromoId: string | null = null;
  const createdOrderCodes: string[] = [];

  try {
    const newUserCookie = await loginAndGetCookie(
      baseUrl,
      tempEmail,
      tempPassword,
      '198.51.100.73'
    );

    // 1. Add shipping address & cart item for fresh user
    const addrRes = await fetch(`${baseUrl}/api/addresses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
      },
      body: JSON.stringify({
        label: 'Kos Baru',
        recipient_name: 'Pengguna Baru Promo',
        phone: '081234567899',
        address: 'Jl. Kemang Selatan No. 12B, Jakarta Selatan',
        city_id: '152',
        postal_code: '12730',
        is_default: true,
      }),
    });
    assert.equal(addrRes.status, 201, `Address create failed: ${await addrRes.clone().text()}`);
    const addrJson = (await addrRes.json()) as { data: { id: string } };
    const addressId = addrJson.data.id;

    const addCart1Res = await fetch(`${baseUrl}/api/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
      },
      body: JSON.stringify({
        variant_id: variantRow.id,
        quantity: 1,
        include_assembly: false,
      }),
    });
    assert.equal(addCart1Res.status, 200);

    // Verify /cart SSR renders RUMA25 for fresh user
    const cartHtmlRes = await fetch(`${baseUrl}/cart`, {
      headers: { Cookie: newUserCookie },
    });
    assert.equal(cartHtmlRes.status, 200);
    const cartHtml = await cartHtmlRes.text();
    assert.ok(
      cartHtml.includes('RUMA25') && cartHtml.includes('Voucher Tersedia'),
      'Expected RUMA25 chip in /cart for new user'
    );

    // Verify > 30 days account with 0 orders is rejected against real DB promo RUMA25
    const oldCreatedAt = new Date(
      Date.now() - 31 * 24 * 60 * 60 * 1000
    ).toISOString();
    const oldUserCheck = await validatePromoCodeForUser({
      supabase: adminDb,
      userId: tempUserId,
      userCreatedAt: oldCreatedAt,
      code: 'RUMA25',
      subtotal: variantRow.price,
    });
    assert.equal(oldUserCheck.ok, false);
    if (!oldUserCheck.ok) {
      assert.ok(oldUserCheck.error.includes('30 hari'));
    }

    // Validate RUMA25 via POST /api/promo/validate
    const valRumaRes = await fetch(`${baseUrl}/api/promo/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
        'x-forwarded-for': '198.51.100.74',
      },
      body: JSON.stringify({
        code: ' ruma25 ',
        subtotal: variantRow.price,
      }),
    });
    assert.equal(valRumaRes.status, 200);
    const valRumaJson = (await valRumaRes.json()) as {
      valid: boolean;
      code: string;
      discountAmount: number;
    };
    const expectedRuma25Discount = Math.floor((variantRow.price * 25) / 100);
    assert.equal(valRumaJson.valid, true);
    assert.equal(valRumaJson.code, 'RUMA25');
    assert.equal(valRumaJson.discountAmount, expectedRuma25Discount);

    // Calculate shipping quote
    const shipRes = await fetch(`${baseUrl}/api/shipping/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
      },
      body: JSON.stringify({
        destination_city_id: '152',
        items: [{ variant_id: variantRow.id, quantity: 1 }],
      }),
    });
    assert.equal(shipRes.status, 200);
    const shipJson = (await shipRes.json()) as {
      data: { options: Array<{ code: string; cost: number }> };
    };
    const courier = shipJson.data.options[0];
    assert.ok(courier, 'Expected at least 1 shipping quote');

    // Scenario 1: Checkout with RUMA25 -> Midtrans Snap succeeds -> webhook marks paid
    const checkoutPageRes = await fetch(`${baseUrl}/checkout?promo=RUMA25`, {
      headers: { Cookie: newUserCookie },
    });
    assert.equal(checkoutPageRes.status, 200);

    const checkout1Res = await fetch(`${baseUrl}/api/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
        'x-forwarded-for': '198.51.100.75',
      },
      body: JSON.stringify({
        address_id: addressId,
        courier_service: courier.code,
        promo_code: 'RUMA25',
        items: [
          {
            variant_id: variantRow.id,
            quantity: 1,
            include_assembly: false,
          },
        ],
      }),
    });
    assert.equal(
      checkout1Res.status,
      201,
      `Checkout 1 failed: ${await checkout1Res.clone().text()}`
    );
    const checkout1Json = (await checkout1Res.json()) as {
      order_code: string;
      snap_token: string;
      snap_redirect_url: string;
      totals: {
        subtotal: number;
        shipping_cost: number;
        discount_amount: number;
        promo_code: string | null;
        grand_total: number;
      };
    };
    createdOrderCodes.push(checkout1Json.order_code);
    assert.ok(checkout1Json.snap_token.length > 0);
    assert.equal(checkout1Json.totals.promo_code, 'RUMA25');
    assert.equal(
      checkout1Json.totals.discount_amount,
      expectedRuma25Discount
    );
    assert.equal(
      checkout1Json.totals.grand_total,
      variantRow.price + courier.cost - expectedRuma25Discount
    );

    await sendSignedWebhook(baseUrl, midtransSecret, {
      orderCode: checkout1Json.order_code,
      grossAmount: checkout1Json.totals.grand_total,
      transactionStatus: 'settlement',
    });

    const { data: order1Row } = await adminDb
      .from('orders')
      .select('status, promo_code, discount_amount, grand_total')
      .eq('order_code', checkout1Json.order_code)
      .single();
    assert.equal(order1Row?.status, 'paid');
    assert.equal(order1Row?.promo_code, 'RUMA25');
    assert.equal(order1Row?.discount_amount, expectedRuma25Discount);
    console.log(
      `PASS Scenario 1: New user applied RUMA25 (${expectedRuma25Discount} off) -> Midtrans Snap token created & order ${checkout1Json.order_code} paid`
    );

    // Scenario 2: Second order by same user & existing customer cannot reuse RUMA25
    const addCart2Res = await fetch(`${baseUrl}/api/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
      },
      body: JSON.stringify({
        variant_id: variantRow.id,
        quantity: 1,
        include_assembly: false,
      }),
    });
    assert.equal(addCart2Res.status, 200);

    const secondValidateRes = await fetch(`${baseUrl}/api/promo/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
        'x-forwarded-for': '198.51.100.76',
      },
      body: JSON.stringify({
        code: 'RUMA25',
        subtotal: variantRow.price,
      }),
    });
    assert.equal(secondValidateRes.status, 400);
    const secondValidateJson = (await secondValidateRes.json()) as {
      error: string;
    };
    assert.ok(secondValidateJson.error.includes('pesanan pertama'));

    const secondCheckoutRes = await fetch(`${baseUrl}/api/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
        'x-forwarded-for': '198.51.100.77',
      },
      body: JSON.stringify({
        address_id: addressId,
        courier_service: courier.code,
        promo_code: 'RUMA25',
        items: [
          {
            variant_id: variantRow.id,
            quantity: 1,
            include_assembly: false,
          },
        ],
      }),
    });
    assert.equal(secondCheckoutRes.status, 400);

    const existingCustValidateRes = await fetch(
      `${baseUrl}/api/promo/validate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: existingCustomerCookie,
          'x-forwarded-for': '198.51.100.78',
        },
        body: JSON.stringify({
          code: 'RUMA25',
          subtotal: variantRow.price,
        }),
      }
    );
    assert.equal(existingCustValidateRes.status, 400);
    console.log(
      'PASS Scenario 2: RUMA25 rejected on 2nd order & ineligible existing account with friendly error'
    );

    // Scenario 3: Admin creates promo via /api/admin/promos -> visible & usable by customer -> cancel restores used_count
    // RBAC guards first
    const unauthAdminRes = await fetch(`${baseUrl}/api/admin/promos`);
    assert.equal(unauthAdminRes.status, 401);
    const custAdminRes = await fetch(`${baseUrl}/api/admin/promos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: existingCustomerCookie,
      },
      body: JSON.stringify({
        code: 'HACK50',
        title: 'Bypass',
        discount_type: 'fixed',
        discount_value: 50_000,
      }),
    });
    assert.equal(custAdminRes.status, 403);

    const adminPageRes = await fetch(`${baseUrl}/admin/promos`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(adminPageRes.status, 200);
    assert.ok((await adminPageRes.text()).includes('RUMA25'));

    const customCode = `E2E${suffix}`;
    const createPromoRes = await fetch(`${baseUrl}/api/admin/promos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        code: customCode,
        title: 'Promo Uji Admin E2E',
        description: 'Potongan Rp 50.000 untuk pengujian CRUD admin.',
        discount_type: 'fixed',
        discount_value: 50_000,
        min_purchase_amount: 100_000,
        usage_limit: 5,
        per_user_limit: 2,
        new_user_only: false,
        is_active: true,
      }),
    });
    assert.equal(
      createPromoRes.status,
      201,
      `Admin create promo failed: ${await createPromoRes.clone().text()}`
    );
    const createPromoJson = (await createPromoRes.json()) as {
      data: { promo: { id: string; code: string } };
    };
    createdPromoId = createPromoJson.data.promo.id;

    // Customer immediately sees customCode in /cart
    const cart2Res = await fetch(`${baseUrl}/cart`, {
      headers: { Cookie: newUserCookie },
    });
    assert.equal(cart2Res.status, 200);
    const cart2Html = await cart2Res.text();
    assert.ok(cart2Html.includes(customCode));
    assert.ok(!cart2Html.includes('Hemat 25%'), 'Used RUMA25 should not show as available chip');

    // Checkout with customCode
    const checkout2Res = await fetch(`${baseUrl}/api/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
        'x-forwarded-for': '198.51.100.79',
      },
      body: JSON.stringify({
        address_id: addressId,
        courier_service: courier.code,
        promo_code: customCode,
        items: [
          {
            variant_id: variantRow.id,
            quantity: 1,
            include_assembly: false,
          },
        ],
      }),
    });
    assert.equal(checkout2Res.status, 201);
    const checkout2Json = (await checkout2Res.json()) as {
      order_code: string;
      totals: { discount_amount: number; promo_code: string | null; grand_total: number };
    };
    createdOrderCodes.push(checkout2Json.order_code);
    assert.equal(checkout2Json.totals.promo_code, customCode);
    assert.equal(checkout2Json.totals.discount_amount, 50_000);

    const { data: promoAfterUse } = await adminDb
      .from('promo_codes')
      .select('used_count')
      .eq('id', createdPromoId)
      .single();
    assert.equal(promoAfterUse?.used_count, 1);

    // Expire webhook restores stock AND used_count back to 0
    await sendSignedWebhook(baseUrl, midtransSecret, {
      orderCode: checkout2Json.order_code,
      grossAmount: checkout2Json.totals.grand_total,
      transactionStatus: 'expire',
    });

    const { data: promoAfterExpire } = await adminDb
      .from('promo_codes')
      .select('used_count')
      .eq('id', createdPromoId)
      .single();
    assert.equal(promoAfterExpire?.used_count, 0);

    // Admin PATCH deactivate & DELETE
    const patchPromoRes = await fetch(
      `${baseUrl}/api/admin/promos/${encodeURIComponent(createdPromoId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({ is_active: false }),
      }
    );
    assert.equal(patchPromoRes.status, 200);

    const inactiveValRes = await fetch(`${baseUrl}/api/promo/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: newUserCookie,
        'x-forwarded-for': '198.51.100.80',
      },
      body: JSON.stringify({ code: customCode, subtotal: variantRow.price }),
    });
    assert.equal(inactiveValRes.status, 400);

    const deletePromoRes = await fetch(
      `${baseUrl}/api/admin/promos/${encodeURIComponent(createdPromoId)}`,
      {
        method: 'DELETE',
        headers: { Cookie: adminCookie },
      }
    );
    assert.equal(deletePromoRes.status, 200);
    createdPromoId = null;
    console.log(
      'PASS Scenario 3: Admin /admin/promos CRUD, customer checkout, expire used_count rollback & deactivate verified'
    );
  } finally {
    if (createdOrderCodes.length > 0) {
      await adminDb.from('orders').delete().in('order_code', createdOrderCodes);
    }
    if (createdPromoId) {
      await adminDb.from('promo_codes').delete().eq('id', createdPromoId);
    }
    if (createdTempRuma25) {
      await adminDb.from('promo_codes').delete().eq('id', ruma25Row.id);
    } else {
      await adminDb
        .from('promo_codes')
        .update({ used_count: ruma25Row.used_count })
        .eq('id', ruma25Row.id);
    }
    await adminDb
      .from('product_variants')
      .update({ stock: variantRow.stock })
      .eq('id', variantRow.id);
    await adminDb.auth.admin.deleteUser(tempUserId);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
