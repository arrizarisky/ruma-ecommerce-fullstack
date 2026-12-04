import 'server-only';

export type ReadJsonResult<AllowEmpty extends boolean = false> =
  | {
      ok: true;
      data: AllowEmpty extends true ? unknown | null : unknown;
      isEmpty: boolean;
    }
  | { ok: false; status: 400 | 413; error: string };

export interface ReadBoundedJsonOptions<AllowEmpty extends boolean = false> {
  maxBytes?: number;
  allowEmpty?: AllowEmpty;
  oversizedErrorMessage?: string;
}

const DEFAULT_MAX_JSON_BYTES = 16_384;

/**
 * Safely reads and parses a JSON request body while enforcing a strict byte limit.
 * Supports `allowEmpty` for endpoints such as `DELETE` that may receive query-only requests.
 */
export async function readBoundedJsonBody<AllowEmpty extends boolean = false>(
  request: Request,
  options?: ReadBoundedJsonOptions<AllowEmpty>
): Promise<ReadJsonResult<AllowEmpty>> {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_JSON_BYTES;
  const allowEmpty = (options?.allowEmpty ?? false) as AllowEmpty;
  const oversizedError =
    options?.oversizedErrorMessage ??
    'Ukuran payload permintaan melebihi batas yang diizinkan.';

  const contentLength = request.headers.get('content-length');
  if (contentLength !== null) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: oversizedError,
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Gagal membaca body request.',
    };
  }

  if (Buffer.byteLength(rawText, 'utf8') > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: oversizedError,
    };
  }

  if (!rawText.trim()) {
    if (allowEmpty) {
      return {
        ok: true,
        data: null as AllowEmpty extends true ? unknown | null : unknown,
        isEmpty: true,
      };
    }
    return {
      ok: false,
      status: 400,
      error: 'Payload JSON wajib diisi.',
    };
  }

  try {
    return {
      ok: true,
      data: JSON.parse(rawText) as unknown,
      isEmpty: false,
    };
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Format JSON tidak valid.',
    };
  }
}
