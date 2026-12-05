import { z } from 'zod';

const uuidSchema = z.uuid({ error: 'Format UUID tidak valid.' });

export const ADVANCEABLE_SHIPMENT_STATUSES = [
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
] as const;

export const createShipmentBodySchema = z.strictObject({
  order_id: uuidSchema,
  package_label: z
    .string({ error: 'Label paket wajib diisi.' })
    .trim()
    .min(2, { error: 'Label paket minimal 2 karakter.' })
    .max(120, { error: 'Label paket maksimal 120 karakter.' }),
  courier_name: z
    .string({ error: 'Nama kurir wajib diisi.' })
    .trim()
    .min(2, { error: 'Nama kurir minimal 2 karakter.' })
    .max(80, { error: 'Nama kurir maksimal 80 karakter.' }),
  tracking_number: z
    .string({ error: 'Nomor resi wajib diisi.' })
    .trim()
    .toUpperCase()
    .min(4, { error: 'Nomor resi minimal 4 karakter.' })
    .max(64, { error: 'Nomor resi maksimal 64 karakter.' })
    .regex(/^[A-Z0-9._/-]+$/, {
      error:
        'Nomor resi hanya boleh berisi huruf, angka, titik, garis miring, garis bawah, atau tanda hubung.',
    }),
  estimated_delivery: z
    .iso.date({ error: 'Format estimasi tiba wajib YYYY-MM-DD.' })
    .nullable()
    .optional(),
  order_item_ids: z
    .array(uuidSchema, {
      error: 'Daftar item paket wajib berupa array UUID.',
    })
    .min(1, { error: 'Pilih minimal 1 item pesanan untuk dimasukkan ke paket.' })
    .max(20, { error: 'Maksimal 20 item per paket pengiriman.' })
    .refine((ids) => new Set(ids).size === ids.length, {
      error: 'Terdapat duplikasi ID item pesanan dalam satu paket.',
    }),
  location: z
    .string()
    .trim()
    .min(2, { error: 'Lokasi event minimal 2 karakter.' })
    .max(120, { error: 'Lokasi event maksimal 120 karakter.' })
    .optional(),
  description: z
    .string()
    .trim()
    .min(4, { error: 'Deskripsi event minimal 4 karakter.' })
    .max(300, { error: 'Deskripsi event maksimal 300 karakter.' })
    .optional(),
});

export const advanceShipmentBodySchema = z.strictObject({
  shipment_id: uuidSchema,
  next_status: z.enum(ADVANCEABLE_SHIPMENT_STATUSES, {
    error: 'Tahapan status kurir berikutnya tidak valid.',
  }),
  location: z
    .string()
    .trim()
    .min(2, { error: 'Lokasi tahapan pengiriman minimal 2 karakter.' })
    .max(120, { error: 'Lokasi tahapan pengiriman maksimal 120 karakter.' })
    .optional(),
  description: z
    .string()
    .trim()
    .min(4, { error: 'Deskripsi tahapan pengiriman minimal 4 karakter.' })
    .max(300, { error: 'Deskripsi tahapan pengiriman maksimal 300 karakter.' })
    .optional(),
});

export type CreateShipmentInput = z.infer<typeof createShipmentBodySchema>;
export type AdvanceShipmentInput = z.infer<typeof advanceShipmentBodySchema>;
