import { NextResponse, type NextRequest } from 'next/server';
import { getPublishedBlogPosts } from '@/lib/queries/blog';
import {
  blogListQuerySchema,
  cleanSearchParams,
} from '@/lib/validators/catalog';

export async function GET(request: NextRequest) {
  try {
    const rawParams = cleanSearchParams(request.nextUrl.searchParams);
    const parsed = blogListQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Parameter kueri artikel blog tidak valid.' },
        { status: 400 }
      );
    }

    const posts = await getPublishedBlogPosts(parsed.data);
    return NextResponse.json({ data: posts }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/blog] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar artikel blog.' },
      { status: 500 }
    );
  }
}
