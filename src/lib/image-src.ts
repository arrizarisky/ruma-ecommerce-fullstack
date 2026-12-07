/**
 * Returns true if the URL/path can be served through Next.js Image Optimization
 * without throwing an unconfigured remotePatterns error at runtime.
 */
export function isNextConfiguredImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname === 'images.unsplash.com') {
      return true;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const supabaseHost = new URL(supabaseUrl).hostname;
      if (
        parsed.hostname === supabaseHost &&
        parsed.pathname.startsWith('/storage/v1/object/public/')
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}
