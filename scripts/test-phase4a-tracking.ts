import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { encryptPII } from '../src/lib/crypto';
import {
  buildShipmentStageTemplate,
  deriveOrderStatusFromShipments,
  NEXT_SHIPMENT_STATUS,
} from '../src/lib/constants/shipment-simulator';
import { generateOrderCode } from '../src/lib/midtrans';
import {
  advanceShipmentBodySchema,
  createShipmentBodySchema,
} from '../src/lib/validators/admin-shipments';
import {
  orderCodeParamsSchema,
  trackOrderBodySchema,
} from '../src/lib/validators/tracking';
import type { Database, OrderStatus } from '../src/types/database';

function runUnitTests() {
  // 1. All 5 rules of deriveOrderStatusFromShipments
  // Fallback when shipments = []
  assert.equal(
    deriveOrderStatusFromShipments([{ shipment_id: null }], [], 'paid'),
    'paid'
  );

  // Rule 1: All items assigned & all shipments delivered -> delivered
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: 's2' }],
      [{ current_status: 'delivered' }, { current_status: 'delivered' }]
    ),
    'delivered'
  );

  // Rule 2: Some items unassigned while >= 1 shipment exists -> partially_shipped
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: null }],
      [{ current_status: 'packed' }]
    ),
    'partially_shipped'
  );
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: null }],
      [{ current_status: 'delivered' }]
    ),
    'partially_shipped'
  );

  // Rule 3: All items assigned & all shipments packed -> processing
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: 's2' }],
      [{ current_status: 'packed' }, { current_status: 'packed' }]
    ),
    'processing'
  );

  // Rule 4: All items assigned & mixed stages (packed + transit OR partial delivered) -> partially_shipped
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: 's2' }],
      [{ current_status: 'picked_up' }, { current_status: 'packed' }]
    ),
    'partially_shipped'
  );
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: 's2' }],
      [{ current_status: 'delivered' }, { current_status: 'out_for_delivery' }]
    ),
    'partially_shipped'
  );

  // Rule 5: All items assigned & all shipments in transit stages -> shipped
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }, { shipment_id: 's2' }],
      [{ current_status: 'picked_up' }, { current_status: 'in_transit' }]
    ),
    'shipped'
  );
  assert.equal(
    deriveOrderStatusFromShipments(
      [{ shipment_id: 's1' }],
      [{ current_status: 'out_for_delivery' }]
    ),
    'shipped'
  );
  console.log('PASS Unit 1: All 5 deriveOrderStatusFromShipments rules verified');

  // 2. Strict Zod v4 validators (z.strictObject + z.iso.date + orderCode)
  const validTrack = trackOrderBodySchema.safeParse({
    order_code: ' #ruma-2026-vspk7j ',
    email: ' Customer@Ruma.Test ',
  });
  assert.equal(validTrack.success, true);
  if (validTrack.success) {
    assert.equal(validTrack.data.order_code, 'RUMA-2026-VSPK7J');
    assert.equal(validTrack.data.email, 'customer@ruma.test');
  }

  assert.equal(
    trackOrderBodySchema.safeParse({
      order_code: 'RUMA-2026-VSPK7J',
      email: 'customer@ruma.test',
      extraField: 'tamper',
    }).success,
    false
  );
  assert.equal(
    trackOrderBodySchema.safeParse({
      order_code: 'INVALID-123',
      email: 'customer@ruma.test',
    }).success,
    false
  );

  assert.equal(
    orderCodeParamsSchema.safeParse({ orderCode: 'ruma-2026-vspk7j' }).success,
    true
  );
  assert.equal(
    orderCodeParamsSchema.safeParse({ orderCode: 'BAD_ORDER' }).success,
    false
  );

  const validCreateShipment = createShipmentBodySchema.safeParse({
    order_id: '11111111-1111-4111-8111-111111111111',
    package_label: 'Paket 1/2 — Meja Lipat',
    courier_name: 'JNE Trucking (JTR)',
    tracking_number: 'jtr-2026-test01-k1',
    estimated_delivery: '2026-12-10',
    order_item_ids: ['22222222-2222-4222-8222-222222222222'],
  });
  assert.equal(validCreateShipment.success, true);

  assert.equal(
    createShipmentBodySchema.safeParse({
      order_id: '11111111-1111-4111-8111-111111111111',
      package_label: 'Paket 1/2',
      courier_name: 'JNE',
      tracking_number: 'JTR-01',
      estimated_delivery: '10-12-2026',
      order_item_ids: ['22222222-2222-4222-8222-222222222222'],
    }).success,
    false
  );

  assert.equal(
    advanceShipmentBodySchema.safeParse({
      shipment_id: '11111111-1111-4111-8111-111111111111',
      next_status: 'packed',
    }).success,
    false
  );
  assert.equal(NEXT_SHIPMENT_STATUS.packed, 'picked_up');
  assert.equal(NEXT_SHIPMENT_STATUS.delivered, null);

  for (const status of [
    'packed',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
  ] as const) {
    const tpl = buildShipmentStageTemplate(status, {
      packageLabel: 'Paket 1/2 — Kursi',
      courierName: 'JNE Trucking (JTR)',
      trackingNumber: 'JTR-2026-TEST01-K1',
      shippingCityName: 'Jakarta Selatan',
    });
    assert.ok(tpl.location.length >= 2);
    assert.ok(tpl.description.length >= 10);
  }
  console.log('PASS Unit 2: Zod v4 strict validators & stage templates verified');
}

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
  password: string
): Promise<string> {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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

function assertNoPiiInTrackResponse(
  rawJsonText: string,
  forbiddenStrings: string[]
) {
  const parsed = JSON.parse(rawJsonText) as { data?: Record<string, unknown> };
  const data = parsed.data;
  assert.ok(data, 'Track response must contain data object');

  const allowedTopKeys = new Set([
    'order_code',
    'status',
    'courier_service',
    'created_at',
    'items',
    'shipments',
    'shipment_events',
  ]);
  for (const key of Object.keys(data)) {
    assert.ok(allowedTopKeys.has(key), `Unexpected key in /api/track: ${key}`);
  }

  for (const forbiddenKey of [
    'shipping_address',
    'shipping_address_encrypted',
    'shipping_city_name',
    'recipient_name',
    'recipientName',
    'phone',
    'email',
    'user_id',
    'recorded_by',
    'raw_webhook_payload',
    'grand_total',
    'subtotal',
    'payment',
  ]) {
    assert.equal(
      rawJsonText.includes(`"${forbiddenKey}"`),
      false,
      `Forbidden key "${forbiddenKey}" leaked in /api/track output`
    );
  }

  const lowerText = rawJsonText.toLowerCase();
  for (const secret of forbiddenStrings) {
    const clean = secret.trim().toLowerCase();
    if (clean.length >= 5) {
      assert.equal(
        lowerText.includes(clean),
        false,
        `Sensitive PII substring leaked in /api/track output`
      );
    }
  }
}

async function runLiveGate4ATests(baseUrl: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const midtransSecret =
    process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() ||
    process.env.MIDTRANS_SERVER_KEY?.trim();

  assert.ok(
    supabaseUrl && serviceRoleKey && midtransSecret,
    'Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or MIDTRANS_SERVER_KEY for live tests'
  );

  const demoPassword = process.env.DEMO_TEST_PASSWORD ?? 'RumaDemo#2026';
  const customerEmail = 'customer@ruma.test';
  const adminEmail = 'admin@ruma.test';

  const adminDb = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Authenticate customer & admin
  const customerCookie = await loginAndGetCookie(
    baseUrl,
    customerEmail,
    demoPassword
  );
  const adminCookie = await loginAndGetCookie(
    baseUrl,
    adminEmail,
    demoPassword
  );
  console.log('PASS Live 1: Authenticated customer@ruma.test & admin@ruma.test');

  // 2. Functional /api/track tests on existing RUMA-2026-VSPK7J BEFORE rate limit test
  const existingCode = 'RUMA-2026-VSPK7J';
  const trackIp = '198.51.100.41';

  const missingRes = await fetch(`${baseUrl}/api/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': trackIp,
    },
    body: JSON.stringify({
      order_code: 'RUMA-2026-ZZZZ99',
      email: customerEmail,
    }),
  });
  assert.equal(missingRes.status, 404);
  const missingBody = (await missingRes.json()) as { error?: string };

  const wrongEmailRes = await fetch(`${baseUrl}/api/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': trackIp,
    },
    body: JSON.stringify({
      order_code: existingCode,
      email: 'wrong-user@ruma.test',
    }),
  });
  assert.equal(wrongEmailRes.status, 404);
  const wrongEmailBody = (await wrongEmailRes.json()) as { error?: string };
  assert.equal(
    wrongEmailBody.error,
    missingBody.error,
    'Anti-enumeration: nonexistent order and mismatched email must return identical 404 message'
  );

  // Also test auth & orderCode validation on GET /api/orders/[orderCode]
  const unauthOrderRes = await fetch(
    `${baseUrl}/api/orders/${encodeURIComponent(existingCode)}`
  );
  assert.equal(unauthOrderRes.status, 401);

  const badFormatOrderRes = await fetch(
    `${baseUrl}/api/orders/NOT-A-VALID-CODE`,
    { headers: { Cookie: customerCookie } }
  );
  assert.equal(badFormatOrderRes.status, 400);

  const ownerOrderRes = await fetch(
    `${baseUrl}/api/orders/${encodeURIComponent(existingCode)}`,
    { headers: { Cookie: customerCookie } }
  );
  assert.equal(ownerOrderRes.status, 200);
  const ownerOrderJson = (await ownerOrderRes.json()) as {
    data: {
      order_code: string;
      shipping_address: {
        recipientName?: string;
        phone?: string;
        address?: string;
      } | null;
      payment?: Record<string, unknown> | null;
    };
  };
  assert.equal(ownerOrderJson.data.order_code, existingCode);
  assert.equal(
    'raw_webhook_payload' in (ownerOrderJson.data.payment ?? {}),
    false,
    'raw_webhook_payload must never be returned'
  );

  const validTrackRes = await fetch(`${baseUrl}/api/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': trackIp,
    },
    body: JSON.stringify({
      order_code: existingCode,
      email: customerEmail,
    }),
  });
  assert.equal(validTrackRes.status, 200);
  const validTrackText = await validTrackRes.text();
  assertNoPiiInTrackResponse(validTrackText, [
    customerEmail,
    ownerOrderJson.data.shipping_address?.recipientName ?? '',
    ownerOrderJson.data.shipping_address?.phone ?? '',
    ownerOrderJson.data.shipping_address?.address ?? '',
  ]);
  console.log(
    'PASS Live 2: Functional /api/track anti-enumeration, zero-PII & /api/orders/[orderCode] guards verified'
  );

  // 3. RBAC Check: customer cannot call POST or PATCH /api/admin/shipments
  const custPostAdminRes = await fetch(`${baseUrl}/api/admin/shipments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: customerCookie,
    },
    body: JSON.stringify({
      order_id: '11111111-1111-4111-8111-111111111111',
      package_label: 'Unauthorized',
      courier_name: 'JNE',
      tracking_number: 'UNAUTH-01',
      order_item_ids: ['22222222-2222-4222-8222-222222222222'],
    }),
  });
  assert.equal(custPostAdminRes.status, 403);

  const custPatchAdminRes = await fetch(`${baseUrl}/api/admin/shipments`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: customerCookie,
    },
    body: JSON.stringify({
      shipment_id: '11111111-1111-4111-8111-111111111111',
      next_status: 'picked_up',
    }),
  });
  assert.equal(custPatchAdminRes.status, 403);
  console.log('PASS Live 3: Customer RBAC blocked (403) on /api/admin/shipments');

  // 4. Multi-Package End-to-End Cycle using a dedicated 2-item order (cleaned up afterwards)
  const { data: usersList } = await adminDb.auth.admin.listUsers({
    page: 1,
    perPage: 100,
  });
  const customerUser = usersList?.users.find(
    (u) => u.email?.toLowerCase() === customerEmail
  );
  assert.ok(customerUser, 'customer@ruma.test user not found in Supabase Auth');

  const { data: variantsData, error: variantsError } = await adminDb
    .from('product_variants')
    .select('id, stock, products(name)')
    .gte('stock', 2)
    .limit(2);
  assert.ok(
    !variantsError && variantsData && variantsData.length === 2,
    'Need at least 2 variants with stock >= 2 for multi-package E2E test'
  );

  // Preserve customer's current cart_items (if any) before create_order_atomic clears them
  const { data: savedCart } = await adminDb
    .from('cart_items')
    .select('user_id, variant_id, quantity, include_assembly, updated_at')
    .eq('user_id', customerUser.id);

  let createdOrderId: string | null = null;
  const syntheticPiiStreet = 'Jl. Uji Gate 4A Rahasia No. 99';
  const syntheticPiiRecipient = 'Budi Rahasia Uji';
  const syntheticPiiPhone = '081999888777';

  try {
    const testOrderCode = generateOrderCode();
    const encryptedAddress = encryptPII(
      JSON.stringify({
        label: 'Uji Gate 4A',
        recipientName: syntheticPiiRecipient,
        phone: syntheticPiiPhone,
        address: syntheticPiiStreet,
        cityId: '152',
        cityName: 'Jakarta Selatan',
        provinceName: 'DKI Jakarta',
        postalCode: '12150',
      })
    );

    const { data: rpcResult, error: rpcError } = await adminDb.rpc(
      'create_order_atomic',
      {
        p_user_id: customerUser.id,
        p_order_code: testOrderCode,
        p_shipping_cost: 85_000,
        p_shipping_address_encrypted: encryptedAddress,
        p_shipping_city_name: 'Jakarta Selatan',
        p_courier_service: 'JNE Trucking (JTR) · Kargo Reguler Darat',
        p_items: [
          {
            variant_id: variantsData[0].id,
            quantity: 1,
            include_assembly: false,
          },
          {
            variant_id: variantsData[1].id,
            quantity: 1,
            include_assembly: false,
          },
        ],
      }
    );
    assert.equal(rpcError, null, `create_order_atomic failed: ${rpcError?.message}`);
    const orderInfo = rpcResult as { order_id: string; grand_total: number };
    createdOrderId = orderInfo.order_id;

    // Pay via real signed Midtrans webhook
    const grossAmountStr = `${orderInfo.grand_total}.00`;
    const sig = createHash('sha512')
      .update(`${testOrderCode}200${grossAmountStr}${midtransSecret}`, 'utf8')
      .digest('hex');

    const webhookRes = await fetch(`${baseUrl}/api/webhooks/midtrans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transaction_time: '2026-12-05 08:10:00',
        transaction_status: 'settlement',
        transaction_id: `sim-4a-${Date.now()}`,
        status_message: 'midtrans payment notification',
        status_code: '200',
        signature_key: sig,
        payment_type: 'bank_transfer',
        order_id: testOrderCode,
        merchant_id: 'G-SIM',
        gross_amount: grossAmountStr,
        fraud_status: 'accept',
        currency: 'IDR',
      }),
    });
    assert.equal(webhookRes.status, 200);

    const { data: orderItemsRows } = await adminDb
      .from('order_items')
      .select('id, product_name_snapshot')
      .eq('order_id', createdOrderId);
    assert.ok(orderItemsRows && orderItemsRows.length === 2);

    const [item1, item2] = orderItemsRows;

    // 4a. Split Paket 1/2 (item1 only) -> orders.status must become 'partially_shipped'
    const pkg1Res = await fetch(`${baseUrl}/api/admin/shipments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        order_id: createdOrderId,
        package_label: `Paket 1/2 — ${item1.product_name_snapshot.slice(0, 30)}`,
        courier_name: 'JNE Trucking (JTR)',
        tracking_number: `JTR-${testOrderCode.slice(5)}-K1`,
        estimated_delivery: '2026-12-10',
        order_item_ids: [item1.id],
      }),
    });
    assert.equal(pkg1Res.status, 201);
    const pkg1Json = (await pkg1Res.json()) as {
      data: { shipment: { id: string }; order_status: OrderStatus };
    };
    assert.equal(pkg1Json.data.order_status, 'partially_shipped');
    const shipment1Id = pkg1Json.data.shipment.id;

    // Guard check: reassigning item1 must return 409
    const dupAssignRes = await fetch(`${baseUrl}/api/admin/shipments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        order_id: createdOrderId,
        package_label: 'Paket Duplikat',
        courier_name: 'JNE',
        tracking_number: `JTR-${testOrderCode.slice(5)}-KD`,
        order_item_ids: [item1.id],
      }),
    });
    assert.equal(dupAssignRes.status, 409);

    // 4b. Split Paket 2/2 (item2 only) -> orders.status must become 'processing'
    const pkg2Res = await fetch(`${baseUrl}/api/admin/shipments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        order_id: createdOrderId,
        package_label: `Paket 2/2 — ${item2.product_name_snapshot.slice(0, 30)}`,
        courier_name: 'JNE Trucking (JTR)',
        tracking_number: `JTR-${testOrderCode.slice(5)}-K2`,
        estimated_delivery: '2026-12-11',
        order_item_ids: [item2.id],
      }),
    });
    assert.equal(pkg2Res.status, 201);
    const pkg2Json = (await pkg2Res.json()) as {
      data: { shipment: { id: string }; order_status: OrderStatus };
    };
    assert.equal(pkg2Json.data.order_status, 'processing');
    const shipment2Id = pkg2Json.data.shipment.id;

    // Stage jump packed -> delivered must return 409
    const jumpRes = await fetch(`${baseUrl}/api/admin/shipments`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        shipment_id: shipment1Id,
        next_status: 'delivered',
      }),
    });
    assert.equal(jumpRes.status, 409);

    // Advance Paket 1/2 to picked_up -> orders.status becomes 'partially_shipped'
    const advance = async (
      shipmentId: string,
      nextStatus: 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered'
    ) => {
      const res = await fetch(`${baseUrl}/api/admin/shipments`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
        body: JSON.stringify({ shipment_id: shipmentId, next_status: nextStatus }),
      });
      assert.equal(res.status, 200);
      return (await res.json()) as {
        data: { order_status: OrderStatus; shipment: { current_status: string } };
      };
    };

    assert.equal((await advance(shipment1Id, 'picked_up')).data.order_status, 'partially_shipped');
    // Advance Paket 2/2 to picked_up -> both in transit => orders.status becomes 'shipped'
    assert.equal((await advance(shipment2Id, 'picked_up')).data.order_status, 'shipped');

    // Advance Paket 1/2 all the way to delivered -> orders.status becomes 'partially_shipped'
    assert.equal((await advance(shipment1Id, 'in_transit')).data.order_status, 'shipped');
    assert.equal((await advance(shipment1Id, 'out_for_delivery')).data.order_status, 'shipped');
    assert.equal((await advance(shipment1Id, 'delivered')).data.order_status, 'partially_shipped');

    // Conditional update / double-click race protection: stale stage on delivered Paket 1/2 returns 409
    const staleRes = await fetch(`${baseUrl}/api/admin/shipments`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        shipment_id: shipment1Id,
        next_status: 'delivered',
      }),
    });
    assert.equal(staleRes.status, 409);

    // Advance Paket 2/2 all the way to delivered -> orders.status automatically becomes 'delivered'
    assert.equal((await advance(shipment2Id, 'in_transit')).data.order_status, 'partially_shipped');
    assert.equal((await advance(shipment2Id, 'out_for_delivery')).data.order_status, 'partially_shipped');
    const finalAdvance = await advance(shipment2Id, 'delivered');
    assert.equal(finalAdvance.data.order_status, 'delivered');

    // Verify GET /api/orders/[orderCode] shows delivered, 2 packages, 10 events, and unlocked manuals
    const detailAfterRes = await fetch(
      `${baseUrl}/api/orders/${encodeURIComponent(testOrderCode)}`,
      { headers: { Cookie: customerCookie } }
    );
    assert.equal(detailAfterRes.status, 200);
    const detailAfterJson = (await detailAfterRes.json()) as {
      data: {
        status: OrderStatus;
        shipments: Array<{ current_status: string; events: unknown[] }>;
        shipment_events: unknown[];
        order_items: Array<{
          is_delivered: boolean;
          assembly_manual_url: string | null;
        }>;
      };
    };
    assert.equal(detailAfterJson.data.status, 'delivered');
    assert.equal(detailAfterJson.data.shipments.length, 2);
    assert.equal(detailAfterJson.data.shipment_events.length, 10);
    assert.ok(detailAfterJson.data.order_items.every((it) => it.is_delivered));
    assert.ok(
      detailAfterJson.data.order_items.some(
        (it) => typeof it.assembly_manual_url === 'string' && it.assembly_manual_url.length > 0
      ),
      'Expected assembly_manual_url to unlock after delivered'
    );

    // Verify POST /api/track on the multi-package order returns both packages & 10 events with 0 PII
    const trackMultiRes = await fetch(`${baseUrl}/api/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.42',
      },
      body: JSON.stringify({
        order_code: testOrderCode,
        email: customerEmail,
      }),
    });
    assert.equal(trackMultiRes.status, 200);
    const trackMultiText = await trackMultiRes.text();
    assertNoPiiInTrackResponse(trackMultiText, [
      customerEmail,
      syntheticPiiStreet,
      syntheticPiiRecipient,
      syntheticPiiPhone,
    ]);
    const trackMultiJson = JSON.parse(trackMultiText) as {
      data: {
        status: OrderStatus;
        shipments: unknown[];
        shipment_events: unknown[];
      };
    };
    assert.equal(trackMultiJson.data.status, 'delivered');
    assert.equal(trackMultiJson.data.shipments.length, 2);
    assert.equal(trackMultiJson.data.shipment_events.length, 10);

    // Verify SSR routes
    const ssrOrderPageRes = await fetch(
      `${baseUrl}/orders/${encodeURIComponent(testOrderCode)}`,
      { headers: { Cookie: customerCookie } }
    );
    assert.equal(ssrOrderPageRes.status, 200);
    const ssrOrderHtml = await ssrOrderPageRes.text();
    assert.ok(ssrOrderHtml.includes(testOrderCode));

    const ssrInvalidOrderRes = await fetch(`${baseUrl}/orders/NOT-VALID`, {
      headers: { Cookie: customerCookie },
    });
    const ssrInvalidHtml = await ssrInvalidOrderRes.text();
    assert.ok(
      ssrInvalidHtml.includes('Pesanan Tidak Ditemukan') &&
        ssrInvalidHtml.includes('noindex') &&
        !ssrInvalidHtml.includes('Pelacakan Pengiriman Multi-Paket'),
      'Expected invalid /orders/NOT-VALID route to render OrderNotFound boundary with noindex'
    );

    const ssrTrackRes = await fetch(
      `${baseUrl}/track?code=${encodeURIComponent(testOrderCode)}`
    );
    assert.equal(ssrTrackRes.status, 200);

    const ssrAdminAsCust = await fetch(`${baseUrl}/admin/shipments`, {
      headers: { Cookie: customerCookie },
      redirect: 'manual',
    });
    assert.equal(ssrAdminAsCust.status, 307);

    const ssrAdminAsAdmin = await fetch(`${baseUrl}/admin/shipments`, {
      headers: { Cookie: adminCookie },
      redirect: 'manual',
    });
    assert.equal(ssrAdminAsAdmin.status, 200);

    console.log(
      `PASS Live 4: Full multi-package cycle verified on ${testOrderCode} (split 2 packages -> delivered -> /orders & /track & /admin/shipments)`
    );
  } finally {
    if (createdOrderId) {
      await adminDb.from('orders').delete().eq('id', createdOrderId);
    }
    // Restore stock for the 2 variants touched by the synthetic test order
    for (const v of variantsData) {
      await adminDb
        .from('product_variants')
        .update({ stock: v.stock })
        .eq('id', v.id);
    }
    // Restore customer's prior cart_items if any existed
    if (savedCart && savedCart.length > 0) {
      await adminDb.from('cart_items').upsert(savedCart, {
        onConflict: 'user_id,variant_id',
      });
    }
  }

  // 5. Rate Limit Stress Test (11x POST /api/track -> 11th request returns HTTP 429)
  const rlIp = `203.0.113.${Math.floor(10 + Math.random() * 200)}`;
  for (let i = 1; i <= 10; i += 1) {
    const res = await fetch(`${baseUrl}/api/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': rlIp,
      },
      body: JSON.stringify({
        order_code: existingCode,
        email: customerEmail,
      }),
    });
    assert.notEqual(
      res.status,
      429,
      `Request #${i} should be within 10 req/min track limit`
    );
  }

  const eleventhRes = await fetch(`${baseUrl}/api/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': rlIp,
    },
    body: JSON.stringify({
      order_code: existingCode,
      email: customerEmail,
    }),
  });
  assert.equal(eleventhRes.status, 429);
  assert.ok(eleventhRes.headers.get('retry-after'));
  console.log(
    `PASS Live 5: Rate limit enforced on 11th POST /api/track (HTTP 429, IP=${rlIp})`
  );
}

async function main() {
  runUnitTests();

  const args = process.argv.slice(2);
  const isLive = args.includes('--live');
  const urlFlagIdx = args.indexOf('--url');
  const baseUrl =
    urlFlagIdx !== -1 && args[urlFlagIdx + 1]
      ? args[urlFlagIdx + 1].replace(/\/+$/, '')
      : 'http://127.0.0.1:3000';

  if (isLive) {
    await runLiveGate4ATests(baseUrl);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
