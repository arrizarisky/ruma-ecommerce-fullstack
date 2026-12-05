import { z } from 'zod';

export const midtransNotificationSchema = z.looseObject({
  order_id: z.string().min(1).max(64),
  status_code: z.string().regex(/^\d{3}$/),
  gross_amount: z.string().regex(/^\d+(\.00)?$/),
  signature_key: z.string().regex(/^[0-9a-f]{128}$/i),
  transaction_status: z.string().min(1).max(32),
  transaction_id: z.string().max(64).optional(),
  payment_type: z.string().max(32).optional(),
  fraud_status: z.string().max(32).optional(),
});

export type MidtransNotificationPayload = z.infer<
  typeof midtransNotificationSchema
>;
