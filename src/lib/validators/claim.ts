import { z } from 'zod';

export const CLAIM_TYPES = [
  'partial_refund',
  'sparepart_replacement',
  'full_return',
] as const;

export const CLAIM_STATUSES = [
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'resolved',
] as const;

export const createClaimFieldsSchema = z.strictObject({
  order_id: z.uuid({ error: 'ID pesanan tidak valid.' }),
  claim_type: z.enum(CLAIM_TYPES, {
    error: 'Jenis klaim garansi tidak valid.',
  }),
  reason: z
    .string({ error: 'Kronologi kerusakan wajib diisi.' })
    .trim()
    .min(15, { error: 'Jelaskan kronologi kendala minimal 15 karakter.' })
    .max(1500, { error: 'Kronologi kendala maksimal 1500 karakter.' }),
});

export const customerClaimsQuerySchema = z.strictObject({});

export const claimIdParamsSchema = z.strictObject({
  id: z.uuid({ error: 'ID klaim garansi tidak valid.' }),
});

export const adminClaimsQuerySchema = z.strictObject({
  status: z.enum(CLAIM_STATUSES).optional(),
});

export const updateAdminClaimBodySchema = z
  .strictObject({
    claim_id: z.uuid({ error: 'ID klaim garansi tidak valid.' }),
    status: z.enum(CLAIM_STATUSES, {
      error: 'Status klaim garansi tidak valid.',
    }),
    admin_notes: z
      .string()
      .trim()
      .max(1500, { error: 'Catatan admin maksimal 1500 karakter.' })
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== 'rejected' ||
      (typeof data.admin_notes === 'string' && data.admin_notes.length >= 5),
    {
      message: 'Catatan penolakan minimal 5 karakter wajib diisi saat menolak klaim.',
      path: ['admin_notes'],
    }
  );

export type CreateClaimFieldsInput = z.infer<typeof createClaimFieldsSchema>;
export type UpdateAdminClaimInput = z.infer<typeof updateAdminClaimBodySchema>;
