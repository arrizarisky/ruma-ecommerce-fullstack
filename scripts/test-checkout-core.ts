import assert from 'node:assert/strict';
import { findShippingCityById } from '../src/lib/constants/cities';

async function main() {
  process.env.MIDTRANS_SERVER_KEY = 'unit-test-dummy-key-fixture';
  delete process.env.MIDTRANS_SIGNATURE_SECRET_KEY;
  delete process.env.SITE_URL;
  delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
  delete process.env.VERCEL_URL;

  const {
    buildSnapPayload,
    computeMidtransSignature,
    extractInstallmentTermFromPayload,
    generateOrderCode,
    verifyMidtransSignature,
  } = await import('../src/lib/midtrans');
  const {
    calculateInstallmentPerMonth,
  } = await import('../src/lib/formatters');
  const {
    buildMatrixShippingQuotes,
    calculateItemCargoWeight,
    computeWeightSummary,
  } = await import('../src/lib/shipping');

  // 1. Midtrans SHA-512 signature verification (timingSafeEqual)
  const orderCode = 'RUMA-2026-K7Q2XM';
  const statusCode = '200';
  const grossAmount = '1450000.00';
  const validSig = computeMidtransSignature(orderCode, statusCode, grossAmount);

  assert.equal(validSig.length, 128);
  assert.equal(
    verifyMidtransSignature(orderCode, statusCode, grossAmount, validSig),
    true
  );

  // Tampered 1 hex char
  const firstChar = validSig[0] === 'a' ? 'b' : 'a';
  const tamperedSig = `${firstChar}${validSig.slice(1)}`;
  assert.equal(
    verifyMidtransSignature(orderCode, statusCode, grossAmount, tamperedSig),
    false
  );

  // Different gross_amount string formatting must fail signature verification
  assert.equal(
    verifyMidtransSignature(orderCode, statusCode, '1450000', validSig),
    false
  );

  // Length mismatch / malformed signature must return false without throwing
  for (const bad of ['', 'abcd', 'z'.repeat(128), validSig.slice(0, 126)]) {
    assert.equal(
      verifyMidtransSignature(orderCode, statusCode, grossAmount, bad),
      false
    );
  }

  // Signature Secret Key override check
  process.env.MIDTRANS_SIGNATURE_SECRET_KEY = 'Custom-Signature-Secret-2026';
  const overriddenSig = computeMidtransSignature(
    orderCode,
    statusCode,
    grossAmount
  );
  assert.notEqual(overriddenSig, validSig);
  assert.equal(
    verifyMidtransSignature(orderCode, statusCode, grossAmount, overriddenSig),
    true
  );
  assert.equal(
    verifyMidtransSignature(orderCode, statusCode, grossAmount, validSig),
    false
  );
  console.log('PASS 1: Midtrans SHA-512 signature verification & secret override');

  // 2. buildSnapPayload expiry & callbacks.finish
  const defaultPayload = buildSnapPayload({
    orderCode,
    grandTotal: 1_550_000,
    shippingCost: 100_000,
    courierLabel: 'JNE Trucking (JTR) · Kargo Reguler Darat',
    customerName: 'Arriza Customer',
    customerEmail: 'customer@ruma.test',
    customerPhone: '081234567890',
    orderItems: [
      {
        variant_id: '11111111-1111-4111-8111-111111111111',
        product_name_snapshot: 'Meja Lipat RUMA',
        variant_label_snapshot: 'Oak / Solid',
        unit_price_snapshot: 700_000,
        quantity: 2,
        include_assembly: true,
        assembly_fee_snapshot: 25_000,
      },
    ],
  });
  assert.deepEqual(defaultPayload.expiry, { unit: 'hours', duration: 24 });
  assert.equal(
    defaultPayload.callbacks.finish,
    `http://localhost:3000/account?tab=orders&order=${orderCode}`
  );
  assert.ok(defaultPayload.item_details);
  const sumItems = defaultPayload.item_details.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  assert.equal(sumItems, 1_550_000);

  process.env.SITE_URL = 'https://ruma-store.vercel.app/ignored-path';
  const prodPayload = buildSnapPayload({
    orderCode,
    grandTotal: 1_550_000,
    shippingCost: 100_000,
    courierLabel: 'JNE Trucking (JTR)',
    customerName: 'Arriza Customer',
    orderItems: [],
  });
  assert.equal(
    prodPayload.callbacks.finish,
    `https://ruma-store.vercel.app/account?tab=orders&order=${orderCode}`
  );

  // Installment threshold checks on buildSnapPayload (>= 500_000 vs < 500_000)
  const expectedInstallmentConfig = {
    required: false,
    terms: {
      bca: [3, 6, 12],
      bni: [3, 6, 12],
      mandiri: [3, 6, 12],
      bri: [3, 6, 12],
      cimb: [3, 6, 12],
      maybank: [3, 6, 12],
      offline: [3, 6, 12],
    },
  };
  assert.deepEqual(defaultPayload.credit_card, {
    secure: true,
    installment: expectedInstallmentConfig,
  });

  const exactThresholdPayload = buildSnapPayload({
    orderCode,
    grandTotal: 500_000,
    shippingCost: 0,
    courierLabel: 'Pickup',
    customerName: 'Arriza Customer',
    orderItems: [],
  });
  assert.deepEqual(exactThresholdPayload.credit_card, {
    secure: true,
    installment: expectedInstallmentConfig,
  });

  const belowThresholdPayload = buildSnapPayload({
    orderCode,
    grandTotal: 499_999,
    shippingCost: 0,
    courierLabel: 'Pickup',
    customerName: 'Arriza Customer',
    orderItems: [],
  });
  assert.deepEqual(belowThresholdPayload.credit_card, { secure: true });
  assert.equal('installment' in belowThresholdPayload.credit_card, false);

  // Safe server-side installment_term extraction & Math.ceil calculator
  assert.equal(
    extractInstallmentTermFromPayload({ installment_term: '6', bank: 'bca' }),
    '6'
  );
  assert.equal(
    extractInstallmentTermFromPayload({ installment_term: 12 }),
    '12'
  );
  for (const invalid of [
    null,
    undefined,
    [],
    {},
    { installment_term: '0' },
    { installment_term: -3 },
    { installment_term: '<script>' },
  ]) {
    assert.equal(extractInstallmentTermFromPayload(invalid), null);
  }
  assert.equal(calculateInstallmentPerMonth(1_000_000, 3), 333_334);
  assert.equal(calculateInstallmentPerMonth(1_000_000, 6), 166_667);
  assert.equal(calculateInstallmentPerMonth(1_000_000, 12), 83_334);

  console.log(
    'PASS 2: Snap payload expiry (24h), item_details sum, callbacks.finish & 0% installment rules'
  );

  // 3. Order code generator format & uniqueness
  const codePattern = /^RUMA-\d{4}-[A-HJ-NP-Z2-9]{6}$/;
  const generatedCodes = new Set<string>();
  for (let i = 0; i < 10_000; i += 1) {
    const code = generateOrderCode();
    assert.match(code, codePattern);
    generatedCodes.add(code);
  }
  assert.equal(generatedCodes.size, 10_000);
  console.log('PASS 3: 10,000 order codes match pattern without collisions');

  // 4. Volumetric formula & cargo matrix
  // Case A: volumetric > actual (120 * 80 * 75 / 4000 = 180 kg vs 15 kg actual)
  const volHeavy = calculateItemCargoWeight(
    { length_cm: 120, width_cm: 80, height_cm: 75, weight_gram: 15_000 },
    2
  );
  assert.equal(volHeavy.volumetricWeightKg, 180);
  assert.equal(volHeavy.unitChargeableWeightKg, 180);
  assert.equal(volHeavy.lineChargeableWeightKg, 360);

  // Case B: actual > volumetric (40 * 40 * 40 / 4000 = 16 kg vs 22.3 kg actual -> ceil = 23 kg)
  const actHeavy = calculateItemCargoWeight(
    { length_cm: 40, width_cm: 40, height_cm: 40, weight_gram: 22_300 },
    1
  );
  assert.equal(actHeavy.actualWeightKg, 22.3);
  assert.equal(actHeavy.volumetricWeightKg, 16);
  assert.equal(actHeavy.unitChargeableWeightKg, 23);

  // Case C: raw ceiling precision (e.g. 50 * 40 * 20.08 -> raw 10.04 -> ceil = 11 kg)
  const ceilPrecision = calculateItemCargoWeight(
    { length_cm: 50, width_cm: 40, height_cm: 21, weight_gram: 5_000 },
    1
  );
  assert.equal(ceilPrecision.unitChargeableWeightKg, 11);

  const dimsMap = new Map([
    [
      'v1',
      { length_cm: 120, width_cm: 80, height_cm: 75, weight_gram: 15_000 },
    ],
    [
      'v2',
      { length_cm: 40, width_cm: 40, height_cm: 40, weight_gram: 22_300 },
    ],
  ]);
  const weightSummary = computeWeightSummary(dimsMap, [
    { variant_id: 'v1', quantity: 1 },
    { variant_id: 'v2', quantity: 1 },
  ]);
  assert.equal(weightSummary.totalChargeableWeightKg, 203);

  const jaksel = findShippingCityById('152');
  const surabaya = findShippingCityById('444');
  const makassar = findShippingCityById('254');
  assert.ok(jaksel && surabaya && makassar);

  const jakselQuotes = buildMatrixShippingQuotes(jaksel, weightSummary);
  const surabayaQuotes = buildMatrixShippingQuotes(surabaya, weightSummary);
  const makassarQuotes = buildMatrixShippingQuotes(makassar, weightSummary);

  assert.equal(jakselQuotes.length, 4);
  assert.ok(jakselQuotes.some((q) => q.code === 'lalamove_instant'));
  assert.equal(surabayaQuotes.length, 3);
  assert.ok(!surabayaQuotes.some((q) => q.code === 'lalamove_instant'));
  assert.equal(makassarQuotes.length, 3);

  const jakselJne = jakselQuotes.find((q) => q.code === 'jne_trucking');
  const makassarJne = makassarQuotes.find((q) => q.code === 'jne_trucking');
  assert.ok(jakselJne && makassarJne);
  assert.ok(makassarJne.cost > jakselJne.cost);
  assert.equal(jakselJne.cost % 1000, 0);
  assert.equal(makassarJne.cost % 1000, 0);
  console.log('PASS 4: Volumetric math & deterministic cargo matrix verified');

  // 5. Promo Discount Math, 30-day New User Window & Snap Promo Item Details
  const {
    calculatePromoDiscount,
    isNewUserWithinWindow,
    normalizePromoCode,
  } = await import('../src/lib/promo');
  const { validatePromoBodySchema } = await import('../src/lib/validators/promo');
  const { checkoutBodySchema } = await import('../src/lib/validators/checkout');
  const { createAdminPromoBodySchema } = await import(
    '../src/lib/validators/admin-promos'
  );

  assert.equal(normalizePromoCode(' ruma25 '), 'RUMA25');

  // Percentage without max cap (RUMA25 = 25% of 899,000 = 224,750)
  assert.equal(
    calculatePromoDiscount(
      { discount_type: 'percentage', discount_value: 25, max_discount_amount: null },
      899_000
    ),
    224_750
  );
  // Percentage with max cap (25% of 2,000,000 = 500,000 -> capped at 300,000)
  assert.equal(
    calculatePromoDiscount(
      { discount_type: 'percentage', discount_value: 25, max_discount_amount: 300_000 },
      2_000_000
    ),
    300_000
  );
  // Fixed discount capped at subtotal
  assert.equal(
    calculatePromoDiscount(
      { discount_type: 'fixed', discount_value: 50_000, max_discount_amount: null },
      1_000_000
    ),
    50_000
  );
  assert.equal(
    calculatePromoDiscount(
      { discount_type: 'fixed', discount_value: 500_000, max_discount_amount: null },
      300_000
    ),
    300_000
  );

  const now = new Date('2026-12-09T00:00:00.000Z');
  assert.equal(isNewUserWithinWindow('2026-12-01T00:00:00.000Z', now), true);
  assert.equal(isNewUserWithinWindow('2026-11-09T00:00:00.000Z', now), true); // exact 30 days
  assert.equal(isNewUserWithinWindow('2026-11-08T23:59:59.000Z', now), false); // > 30 days

  // Snap payload with promo discount keeps item_details sum === gross_amount
  // Also tests installment threshold: subtotal 550k + shipping 50k - 25% (137.5k) = 462.5k (< 500k -> no installment)
  const promoSnapPayload = buildSnapPayload({
    orderCode: 'RUMA-2026-PROMO1',
    grandTotal: 462_500,
    shippingCost: 50_000,
    courierLabel: 'JNE Trucking (JTR)',
    discountAmount: 137_500,
    promoCode: 'RUMA25',
    promoTitle: 'Diskon Pengguna Baru 25%',
    customerName: 'User Baru',
    orderItems: [
      {
        variant_id: '11111111-1111-4111-8111-111111111111',
        product_name_snapshot: 'Kursi Lipat RUMA',
        variant_label_snapshot: 'Sage / Birch',
        unit_price_snapshot: 550_000,
        quantity: 1,
        include_assembly: false,
        assembly_fee_snapshot: 0,
      },
    ],
  });
  assert.ok(promoSnapPayload.item_details);
  const promoLine = promoSnapPayload.item_details.find(
    (item) => item.id === 'PROMO-RUMA25'
  );
  assert.deepEqual(promoLine, {
    id: 'PROMO-RUMA25',
    name: 'Diskon Pengguna Baru 25%',
    price: -137_500,
    quantity: 1,
  });
  assert.equal(
    promoSnapPayload.item_details.reduce((s, it) => s + it.price * it.quantity, 0),
    462_500
  );
  assert.deepEqual(promoSnapPayload.credit_card, { secure: true });

  // Strict Zod v4 checks for promo & checkout schemas
  assert.equal(
    validatePromoBodySchema.safeParse({ code: 'RUMA25', subtotal: 500_000 }).success,
    true
  );
  assert.equal(
    validatePromoBodySchema.safeParse({
      code: 'RUMA25',
      subtotal: 500_000,
      discountAmount: 999_999,
    }).success,
    false
  );
  assert.equal(
    checkoutBodySchema.safeParse({
      address_id: '11111111-1111-4111-8111-111111111111',
      courier_service: 'jne_trucking',
      promo_code: 'RUMA25',
      items: [
        {
          variant_id: '22222222-2222-4222-8222-222222222222',
          quantity: 1,
          include_assembly: false,
        },
      ],
    }).success,
    true
  );
  assert.equal(
    createAdminPromoBodySchema.safeParse({
      code: 'HEMAT 50',
      title: 'Promo Invalid Spasi',
      discount_type: 'fixed',
      discount_value: 50_000,
    }).success,
    false
  );
  assert.equal(
    createAdminPromoBodySchema.safeParse({
      code: 'OVER100',
      title: 'Promo Persen Invalid',
      discount_type: 'percentage',
      discount_value: 150,
    }).success,
    false
  );
  console.log(
    'PASS 5: Promo calculation, 30-day window, Snap discount item_details & strict Zod schemas verified'
  );

  // 6. Direct Buy Now URL builder/parser & checkout_mode validation
  const {
    buildBuyNowUrl,
    parseBuyNowItemsParam,
    parseBuyNowSearchParams,
  } = await import('../src/lib/buy-now');

  const v1 = '11111111-1111-4111-8111-111111111111';
  const v2 = '22222222-2222-4222-8222-222222222222';

  const singleUrl = buildBuyNowUrl([
    { variantId: v1, quantity: 2, includeAssembly: true },
  ]);
  const singleParams = new URL(singleUrl, 'http://localhost:3000').searchParams;
  const parsedSingle = parseBuyNowSearchParams({
    mode: singleParams.get('mode') ?? undefined,
    items: singleParams.get('items') ?? undefined,
  });
  assert.equal(parsedSingle.isBuyNow, true);
  assert.deepEqual(parsedSingle.items, [
    { variantId: v1, quantity: 2, includeAssembly: true },
  ]);

  const multiUrl = buildBuyNowUrl([
    { variantId: v1, quantity: 1, includeAssembly: false },
    { variantId: v2, quantity: 3, includeAssembly: true },
  ]);
  const multiParams = new URL(multiUrl, 'http://localhost:3000').searchParams;
  const parsedMulti = parseBuyNowSearchParams({
    mode: multiParams.get('mode') ?? undefined,
    items: multiParams.get('items') ?? undefined,
  });
  assert.equal(parsedMulti.isBuyNow, true);
  assert.deepEqual(parsedMulti.items, [
    { variantId: v1, quantity: 1, includeAssembly: false },
    { variantId: v2, quantity: 3, includeAssembly: true },
  ]);

  // Invalid / manipulative buy_now params must return null
  for (const badItems of [
    undefined,
    '',
    'not-a-uuid:1:0',
    `${v1}:0:0`,
    `${v1}:21:0`,
    `${v1}:1:2`,
    `${v1}:1`,
    `${v1}:1:0,${v1}:2:0`,
  ]) {
    assert.equal(parseBuyNowItemsParam(badItems), null);
  }
  assert.deepEqual(
    parseBuyNowSearchParams({ mode: 'cart', items: `${v1}:1:0` }),
    { isBuyNow: false, items: null }
  );

  // checkoutBodySchema accepts checkout_mode 'buy_now' and rejects tampering
  assert.equal(
    checkoutBodySchema.safeParse({
      address_id: v1,
      courier_service: 'jne_trucking',
      checkout_mode: 'buy_now',
      items: [{ variant_id: v2, quantity: 1, include_assembly: false }],
    }).success,
    true
  );
  assert.equal(
    checkoutBodySchema.safeParse({
      address_id: v1,
      courier_service: 'jne_trucking',
      checkout_mode: 'invalid_mode',
      items: [{ variant_id: v2, quantity: 1, include_assembly: false }],
    }).success,
    false
  );
  assert.equal(
    checkoutBodySchema.safeParse({
      address_id: v1,
      courier_service: 'jne_trucking',
      checkout_mode: 'buy_now',
      price: 1,
      items: [{ variant_id: v2, quantity: 1, include_assembly: false }],
    }).success,
    false
  );
  console.log(
    'PASS 6: Direct Buy Now URL parser/builder & checkout_mode Zod validation verified'
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
