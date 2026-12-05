import 'server-only';

const LOCAL_FALLBACK_ORIGIN = 'http://localhost:3000';

/**
 * Resolves the authoritative application origin on the server without adding
 * extra `NEXT_PUBLIC_*` environment variables (AGENTS.md allows only 3 public vars).
 */
export function getSiteUrl(): string {
  const candidates = [
    process.env.SITE_URL?.trim(),
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : undefined,
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL.trim()}`
      : undefined,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed candidate and try next fallback
    }
  }

  return LOCAL_FALLBACK_ORIGIN;
}
