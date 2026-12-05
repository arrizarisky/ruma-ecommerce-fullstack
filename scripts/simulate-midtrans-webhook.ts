import { createHash } from 'node:crypto';

interface CliOptions {
  orderCode: string;
  grossAmount: string;
  status: string;
  fraudStatus: string;
  statusCode: string;
  paymentType: string;
  badSignature: boolean;
  baseUrl: string;
}

function parseArgs(argv: string[]): CliOptions {
  const opts: Partial<CliOptions> = {
    status: 'settlement',
    fraudStatus: 'accept',
    paymentType: 'bank_transfer',
    badSignature: false,
    baseUrl: 'http://localhost:3000',
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];

    if (arg === '--order' && next) {
      opts.orderCode = next.trim();
      i += 1;
    } else if (arg === '--amount' && next) {
      const cleaned = next.trim();
      opts.grossAmount = /^\d+$/.test(cleaned) ? `${cleaned}.00` : cleaned;
      i += 1;
    } else if (arg === '--status' && next) {
      opts.status = next.trim().toLowerCase();
      i += 1;
    } else if (arg === '--fraud' && next) {
      opts.fraudStatus = next.trim().toLowerCase();
      i += 1;
    } else if (arg === '--payment-type' && next) {
      opts.paymentType = next.trim();
      i += 1;
    } else if (arg === '--url' && next) {
      opts.baseUrl = next.trim().replace(/\/+$/, '');
      i += 1;
    } else if (arg === '--bad-signature') {
      opts.badSignature = true;
    }
  }

  if (!opts.orderCode || !opts.grossAmount) {
    console.error(
      'Usage: npm run webhook:simulate -- --order RUMA-2026-XXXXXX --amount 1250000 [--status settlement|capture|pending|expire|cancel|deny] [--fraud accept|challenge] [--bad-signature] [--url http://localhost:3000]'
    );
    process.exit(1);
  }

  const statusCode =
    opts.status === 'pending'
      ? '201'
      : opts.status === 'expire' ||
          opts.status === 'cancel' ||
          opts.status === 'deny'
        ? '202'
        : '200';

  return {
    orderCode: opts.orderCode,
    grossAmount: opts.grossAmount,
    status: opts.status ?? 'settlement',
    fraudStatus: opts.fraudStatus ?? 'accept',
    statusCode,
    paymentType: opts.paymentType ?? 'bank_transfer',
    badSignature: Boolean(opts.badSignature),
    baseUrl: opts.baseUrl ?? 'http://localhost:3000',
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const secretKey =
    process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() ||
    process.env.MIDTRANS_SERVER_KEY?.trim();

  if (!secretKey) {
    console.error(
      'Missing MIDTRANS_SIGNATURE_SECRET_KEY / MIDTRANS_SERVER_KEY in environment.'
    );
    process.exit(1);
  }

  let signatureKey = createHash('sha512')
    .update(
      `${opts.orderCode}${opts.statusCode}${opts.grossAmount}${secretKey}`,
      'utf8'
    )
    .digest('hex');

  if (opts.badSignature) {
    const flipped = signatureKey[0] === '0' ? 'f' : '0';
    signatureKey = `${flipped}${signatureKey.slice(1)}`;
  }

  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const payload = {
    transaction_time: now,
    transaction_status: opts.status,
    transaction_id: `sim-${Date.now()}`,
    status_message: 'midtrans simulated notification',
    status_code: opts.statusCode,
    signature_key: signatureKey,
    payment_type: opts.paymentType,
    order_id: opts.orderCode,
    merchant_id: 'G-SIMULATED',
    gross_amount: opts.grossAmount,
    fraud_status: opts.fraudStatus,
    currency: 'IDR',
  };

  const endpoint = `${opts.baseUrl}/api/webhooks/midtrans`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  console.log(`POST ${endpoint} -> HTTP ${response.status}`);
  console.log(text);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
