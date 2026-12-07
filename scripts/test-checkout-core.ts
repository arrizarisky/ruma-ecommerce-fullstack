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
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
