import { NextResponse, type NextRequest } from 'next/server';
import {
  revalidateBlogRoutes,
  slugifyBlogTitle,
  validateRelatedProductIds,
} from '@/lib/admin/blog-posts';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { fetchAdminBlogPageDataWithClient } from '@/lib/queries/admin-blog';
import { MAX_IMAGE_FILE_BYTES, uploadProductImage } from '@/lib/storage';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import {
  adminBlogQuerySchema,
  createAdminBlogBodySchema,
} from '@/lib/validators/admin-blog';
import { cleanSearchParams } from '@/lib/validators/catalog';

const ALLOWED_BLOG_IMAGE_FORM_KEYS = new Set(['file', 'folder']);
const MAX_BLOG_IMAGE_MULTIPART_BYTES = MAX_IMAGE_FILE_BYTES + 256 * 1024;

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/blog');
    if (!auth.ok) return auth.response;

    const queryParsed = adminBlogQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: 'Parameter permintaan artikel blog admin tidak valid.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const payload = await fetchAdminBlogPageDataWithClient(admin);

    return NextResponse.json(
      { data: payload },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/admin/blog] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar artikel blog admin.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/blog');
    if (!auth.ok) return auth.response;

    const contentType = (
      request.headers.get('content-type') ?? ''
    ).toLowerCase();
    const admin = createAdminClient();

    // Branch A: Multipart Cover Image Upload to `product-media` (folder `blog/`)
    if (contentType.includes('multipart/form-data')) {
      const contentLengthHeader = request.headers.get('content-length');
      if (contentLengthHeader !== null) {
        const parsedLength = Number(contentLengthHeader);
        if (
          Number.isFinite(parsedLength) &&
          parsedLength > MAX_BLOG_IMAGE_MULTIPART_BYTES
        ) {
          return NextResponse.json(
            { error: 'Ukuran berkas gambar sampul melebihi batas maksimal 5 MB.' },
            { status: 413 }
          );
        }
      }

      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return NextResponse.json(
          { error: 'Gagal membaca form unggahan gambar sampul artikel.' },
          { status: 400 }
        );
      }

      for (const key of formData.keys()) {
        if (!ALLOWED_BLOG_IMAGE_FORM_KEYS.has(key)) {
          return NextResponse.json(
            { error: 'Terdapat field formulir gambar yang tidak diizinkan.' },
            { status: 400 }
          );
        }
      }

      const rawFile = formData.get('file');
      if (!(rawFile instanceof File)) {
        return NextResponse.json(
          { error: 'File gambar sampul artikel wajib dilampirkan.' },
          { status: 400 }
        );
      }

      const rawFolder = formData.get('folder');
      const folderKey =
        typeof rawFolder === 'string' && rawFolder.trim().length > 0
          ? rawFolder.trim()
          : 'blog';

      const uploadResult = await uploadProductImage(admin, folderKey, rawFile);
      if (!uploadResult.ok) {
        return NextResponse.json(
          { error: uploadResult.error },
          { status: uploadResult.status }
        );
      }

      return NextResponse.json(
        {
          data: {
            publicUrl: uploadResult.publicUrl,
            path: uploadResult.path,
          },
        },
        { status: 201 }
      );
    }

    // Branch B: JSON Create Blog Post
    if (!contentType.includes('application/json')) {
      return NextResponse.json(
        {
          error:
            'Content-Type wajib application/json atau multipart/form-data.',
        },
        { status: 415 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 128_000 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = createAdminBlogBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembuatan artikel blog tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const relatedCheck = await validateRelatedProductIds(
      admin,
      payload.related_product_ids ?? []
    );
    if (!relatedCheck.ok) {
      return NextResponse.json({ error: relatedCheck.error }, { status: 400 });
    }

    const slug = payload.slug ?? slugifyBlogTitle(payload.title);
    const isPublished = payload.is_published ?? true;
    const nowIso = new Date().toISOString();
    const contentMarkdown = (payload.content_markdown ?? payload.content)!;

    const { data: createdPost, error: insertError } = await admin
      .from('blog_posts')
      .insert({
        slug,
        title: payload.title,
        category: payload.category,
        excerpt: payload.excerpt,
        content_markdown: contentMarkdown,
        cover_image_url: payload.cover_image_url,
        author_name: payload.author_name ?? 'Tim Editorial RUMA',
        read_time_minutes: payload.read_time_minutes ?? 5,
        related_product_ids: relatedCheck.uniqueIds,
        is_published: isPublished,
        published_at: nowIso,
      })
      .select('*')
      .single();

    if (insertError || !createdPost) {
      if (insertError?.code === '23505') {
        return NextResponse.json(
          { error: `Slug artikel "${slug}" sudah digunakan.` },
          { status: 409 }
        );
      }
      console.error(
        '[POST /api/admin/blog] Insert error:',
        insertError?.message
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan artikel blog baru.' },
        { status: 500 }
      );
    }

    revalidateBlogRoutes([createdPost.slug]);
    return NextResponse.json({ data: { post: createdPost } }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/blog] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat artikel blog.' },
      { status: 500 }
    );
  }
}
