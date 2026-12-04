import { z } from 'zod';

/**
 * Default landing path after authentication during Fase 2A
 * (switchable to '/account' once MyAccountPage is migrated in Fase 3).
 */
export const AUTHENTICATED_HOME_PATH = '/';

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: 'Format alamat email tidak valid.' })),
    password: z
      .string()
      .min(6, { error: 'Kata sandi minimal 6 karakter.' })
      .max(128, { error: 'Kata sandi terlalu panjang.' }),
  })
  .strict();

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, { error: 'Nama depan wajib diisi.' })
      .max(60, { error: 'Nama depan terlalu panjang.' }),
    lastName: z
      .string()
      .trim()
      .min(1, { error: 'Nama belakang wajib diisi.' })
      .max(60, { error: 'Nama belakang terlalu panjang.' }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: 'Format alamat email tidak valid.' })),
    phone: z
      .string()
      .trim()
      .min(8, { error: 'Nomor telepon minimal 8 digit.' })
      .max(20, { error: 'Nomor telepon terlalu panjang.' })
      .regex(/^[0-9+\-\s()]+$/, {
        error: 'Nomor telepon hanya boleh berisi angka dan simbol +, -, atau spasi.',
      }),
    password: z
      .string()
      .min(6, { error: 'Kata sandi minimal 6 karakter.' })
      .max(128, { error: 'Kata sandi terlalu panjang.' }),
    subscribePromo: z.boolean().optional(),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: 'Format alamat email tidak valid.' })),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/**
 * Prevents Open Redirect vulnerabilities by only allowing safe relative paths.
 */
export function sanitizeNextPath(
  next?: string | null,
  fallback: string = AUTHENTICATED_HOME_PATH
): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed === '/login' ||
    trimmed === '/register' ||
    trimmed.startsWith('/login?') ||
    trimmed.startsWith('/register?')
  ) {
    return fallback;
  }
  return trimmed;
}
