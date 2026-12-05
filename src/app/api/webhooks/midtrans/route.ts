import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { verifyMidtransSignature } from '@/lib/midtrans';
import { createAdminClient } from '@/lib/supabase/admin';
import { midtransNotificationSchema } from '@/lib/validators/midtrans';
import type { Json, OrderStatus } from '@/types/database';

const FINAL_ORDER_STATUSES = new Set<OrderStatus>([
  'paid',
  'processing',
  'partially_shipped',
  'shipped',
  'delivered',
  'completed',
  'cancelled',
  'refunded',
]);

export async function POST(request: NextRequest) {
  try {
    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 32_768 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = midtransNotificationSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Payload notifikasi Midtrans tidak valid.' },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // 1. Verify SHA-512 signature with exact raw gross_amount string via timingSafeEqual
    const signatureValid = verifyMidtransSignature(
      payload.order_id,
      payload.status_code,
      payload.gross_amount,
      payload.signature_key
    );

    if (!signatureValid) {
      console.warn(
        `[POST /api/webhooks/midtrans] Invalid signature rejected for order_id=${payload.order_id}`
      );
      return NextResponse.json(
        { error: 'Tanda tangan webhook Midtrans tidak valid.' },
        { status: 403 }
      );
    }

    const admin = createAdminClient();

    // 2. Lookup order by order_code
    const { data: order, error: orderError } = await admin
      .from('orders')
      .select('id, order_code, status, grand_total')
      .eq('order_code', payload.order_id)
      .maybeSingle();

    if (orderError) {
      console.error(
        '[POST /api/webhooks/midtrans] Order lookup error:',
        orderError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data pesanan.' },
        { status: 500 }
      );
    }

    if (!order) {
      // Acknowledge unknown/test notifications so Midtrans does not retry endlessly
      return NextResponse.json(
        { received: true, ignored: 'order_not_found' },
        { status: 200 }
      );
    }

    const { data: paymentRow, error: paymentLookupError } = await admin
      .from('payments')
      .select('id, gross_amount')
      .eq('order_id', order.id)
      .maybeSingle();

    if (paymentLookupError) {
      console.error(
        '[POST /api/webhooks/midtrans] Payment lookup error:',
        paymentLookupError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data pembayaran.' },
        { status: 500 }
      );
    }

    // 3. Validate numeric gross_amount against authoritative grand_total
    const webhookAmount = Math.round(Number(payload.gross_amount));
    if (
      !Number.isSafeInteger(webhookAmount) ||
      webhookAmount !== order.grand_total ||
      (paymentRow && webhookAmount !== paymentRow.gross_amount)
    ) {
      console.error('[POST /api/webhooks/midtrans] Gross amount mismatch', {
        orderCode: order.order_code,
        expectedGrandTotal: order.grand_total,
        expectedPaymentAmount: paymentRow?.gross_amount ?? null,
        receivedRaw: payload.gross_amount,
      });
      return NextResponse.json(
        { error: 'Nominal transaksi tidak sesuai dengan tagihan pesanan.' },
        { status: 400 }
      );
    }

    const txStatus = payload.transaction_status.toLowerCase();
    const fraudStatus = payload.fraud_status?.toLowerCase();
    const isSuccess =
      txStatus === 'settlement' ||
      (txStatus === 'capture' && fraudStatus === 'accept');
    const isCancelled =
      txStatus === 'expire' || txStatus === 'cancel' || txStatus === 'deny';

    // 4. Idempotency guard on final order states
    if (FINAL_ORDER_STATUSES.has(order.status)) {
      if (order.status === 'cancelled' && isSuccess) {
        console.error(
          `[POST /api/webhooks/midtrans] CRITICAL: Late success notification (${txStatus}) arrived for already cancelled order ${order.order_code}. Manual refund review required.`
        );
      }

      return NextResponse.json(
        { received: true, idempotent: true },
        { status: 200 }
      );
    }

    const nowIso = new Date().toISOString();
    const rawWebhookPayload = bodyResult.data as Json;

    // 5. Apply verified transition
    if (isSuccess) {
      const { data: updatedRows, error: orderUpdateError } = await admin
        .from('orders')
        .update({ status: 'paid', updated_at: nowIso })
        .eq('id', order.id)
        .eq('status', 'pending_payment')
        .select('id');

      if (orderUpdateError) {
        console.error(
          '[POST /api/webhooks/midtrans] Order paid update error:',
          orderUpdateError.message
        );
        return NextResponse.json(
          { error: 'Gagal memperbarui status pembayaran pesanan.' },
          { status: 500 }
        );
      }

      if (!updatedRows || updatedRows.length === 0) {
        return NextResponse.json(
          { received: true, idempotent: true },
          { status: 200 }
        );
      }

      const { error: paymentUpdateError } = await admin
        .from('payments')
        .update({
          midtrans_transaction_id: payload.transaction_id ?? null,
          payment_type: payload.payment_type ?? null,
          transaction_status: txStatus,
          fraud_status: payload.fraud_status ?? null,
          signature_verified: true,
          raw_webhook_payload: rawWebhookPayload,
          paid_at: nowIso,
          updated_at: nowIso,
        })
        .eq('order_id', order.id);

      if (paymentUpdateError) {
        console.error(
          '[POST /api/webhooks/midtrans] Payment success update error:',
          paymentUpdateError.message
        );
        return NextResponse.json(
          { error: 'Gagal mencatat bukti pembayaran.' },
          { status: 500 }
        );
      }

      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (isCancelled) {
      const { error: restoreError } = await admin.rpc(
        'restore_order_stock_atomic',
        { p_order_id: order.id }
      );

      if (restoreError) {
        console.error(
          '[POST /api/webhooks/midtrans] restore_order_stock_atomic error:',
          restoreError.message
        );
        return NextResponse.json(
          { error: 'Gagal mengembalikan stok pesanan yang dibatalkan.' },
          { status: 500 }
        );
      }

      const { error: paymentUpdateError } = await admin
        .from('payments')
        .update({
          midtrans_transaction_id: payload.transaction_id ?? null,
          payment_type: payload.payment_type ?? null,
          transaction_status: txStatus,
          fraud_status: payload.fraud_status ?? null,
          signature_verified: true,
          raw_webhook_payload: rawWebhookPayload,
          updated_at: nowIso,
        })
        .eq('order_id', order.id);

      if (paymentUpdateError) {
        console.error(
          '[POST /api/webhooks/midtrans] Payment cancel update error:',
          paymentUpdateError.message
        );
        return NextResponse.json(
          { error: 'Gagal memperbarui status pembatalan pembayaran.' },
          { status: 500 }
        );
      }

      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Pending / capture challenge / intermediate state
    const { error: paymentPendingError } = await admin
      .from('payments')
      .update({
        midtrans_transaction_id: payload.transaction_id ?? null,
        payment_type: payload.payment_type ?? null,
        transaction_status: txStatus,
        fraud_status: payload.fraud_status ?? null,
        signature_verified: true,
        raw_webhook_payload: rawWebhookPayload,
        updated_at: nowIso,
      })
      .eq('order_id', order.id);

    if (paymentPendingError) {
      console.error(
        '[POST /api/webhooks/midtrans] Payment pending update error:',
        paymentPendingError.message
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan pembaruan status transaksi.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error('[POST /api/webhooks/midtrans] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses notifikasi Midtrans.' },
      { status: 500 }
    );
  }
}
