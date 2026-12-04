import { NextResponse, type NextRequest } from 'next/server';
import { getBlogPostBySlug } from '@/lib/queries/blog';
import { blogSlugParamsSchema } from '@/lib/validators/catalog';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const rawParams = await context.params;
    const parsed = blogSlugParamsSchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Slug artikel tidak valid.' },
        { status: 400 }
      );
    }

    const post = await getBlogPostBySlug(parsed.data.slug);
    if (!post) {
      return NextResponse.json(
        { error: 'Artikel tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: post }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/blog/[slug]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat detail artikel blog.' },
      { status: 500 }
    );
  }
}
