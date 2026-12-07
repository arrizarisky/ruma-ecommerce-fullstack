import { NextResponse, type NextRequest } from 'next/server';
import {
  revalidateBlogRoutes,
  validateRelatedProductIds,
} from '@/lib/admin/blog-posts';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import {
  blogPostIdParamsSchema,
  updateAdminBlogBodySchema,
} from '@/lib/validators/admin-blog';
import type { TablesUpdate } from '@/types/database';

export async function PATCH(
  request: NextRequest,
  context: RouteContext<'/api/admin/blog/[id]'>
) {
  try {
    const auth = await verifyAdminSession('api/admin/blog/[id]');
    if (!auth.ok) return auth.response;

    const rawParams = await context.params;
    const paramsParsed = blogPostIdParamsSchema.safeParse(rawParams);
    if (!paramsParsed.success) {
      return NextResponse.json(
        { error: 'ID artikel tidak valid.' },
        { status: 400 }
      );
    }
    const postId = paramsParsed.data.id;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 128_000 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = updateAdminBlogBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan artikel blog tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const admin = createAdminClient();

    const { data: existingPost, error: lookupError } = await admin
      .from('blog_posts')
      .select('id, slug, is_published')
      .eq('id', postId)
      .maybeSingle();

    if (lookupError) {
      console.error(
        '[PATCH /api/admin/blog/[id]] Lookup error:',
        lookupError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data artikel blog.' },
        { status: 500 }
      );
    }

    if (!existingPost) {
      return NextResponse.json(
        { error: 'Artikel blog tidak ditemukan.' },
        { status: 404 }
      );
    }

    const updateFields: TablesUpdate<'blog_posts'> = {};
    if (payload.title !== undefined) updateFields.title = payload.title;
    if (payload.slug !== undefined) updateFields.slug = payload.slug;
    if (payload.category !== undefined) updateFields.category = payload.category;
    if (payload.excerpt !== undefined) updateFields.excerpt = payload.excerpt;

    const nextContent = payload.content_markdown ?? payload.content;
    if (nextContent !== undefined) {
      updateFields.content_markdown = nextContent;
    }

    if (payload.cover_image_url !== undefined) {
      updateFields.cover_image_url = payload.cover_image_url;
    }
    if (payload.author_name !== undefined) {
      updateFields.author_name = payload.author_name;
    }
    if (payload.read_time_minutes !== undefined) {
      updateFields.read_time_minutes = payload.read_time_minutes;
    }

    if (payload.related_product_ids !== undefined) {
      const relatedCheck = await validateRelatedProductIds(
        admin,
        payload.related_product_ids
      );
      if (!relatedCheck.ok) {
        return NextResponse.json(
          { error: relatedCheck.error },
          { status: 400 }
        );
      }
      updateFields.related_product_ids = relatedCheck.uniqueIds;
    }

    if (payload.is_published !== undefined) {
      updateFields.is_published = payload.is_published;
      if (payload.is_published === true && existingPost.is_published === false) {
        updateFields.published_at = new Date().toISOString();
      }
    }

    const { data: updatedPost, error: updateError } = await admin
      .from('blog_posts')
      .update(updateFields)
      .eq('id', postId)
      .select('*')
      .single();

    if (updateError || !updatedPost) {
      if (updateError?.code === '23505') {
        return NextResponse.json(
          { error: 'Slug artikel sudah digunakan oleh artikel lain.' },
          { status: 409 }
        );
      }
      console.error(
        '[PATCH /api/admin/blog/[id]] Update error:',
        updateError?.message
      );
      return NextResponse.json(
        { error: 'Gagal memperbarui artikel blog.' },
        { status: 500 }
      );
    }

    revalidateBlogRoutes([existingPost.slug, updatedPost.slug]);
    return NextResponse.json({ data: { post: updatedPost } }, { status: 200 });
  } catch (err) {
    console.error('[PATCH /api/admin/blog/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui artikel blog.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/admin/blog/[id]'>
) {
  try {
    const auth = await verifyAdminSession('api/admin/blog/[id]');
    if (!auth.ok) return auth.response;

    const rawParams = await context.params;
    const paramsParsed = blogPostIdParamsSchema.safeParse(rawParams);
    if (!paramsParsed.success) {
      return NextResponse.json(
        { error: 'ID artikel tidak valid.' },
        { status: 400 }
      );
    }
    const postId = paramsParsed.data.id;

    const admin = createAdminClient();
    const { data: deleted, error: deleteError } = await admin
      .from('blog_posts')
      .delete()
      .eq('id', postId)
      .select('id, slug')
      .maybeSingle();

    if (deleteError) {
      console.error(
        '[DELETE /api/admin/blog/[id]] Delete error:',
        deleteError.message
      );
      return NextResponse.json(
        { error: 'Gagal menghapus artikel blog.' },
        { status: 500 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { error: 'Artikel blog tidak ditemukan.' },
        { status: 404 }
      );
    }

    revalidateBlogRoutes([deleted.slug]);
    return NextResponse.json(
      { data: { deletedId: deleted.id } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/admin/blog/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus artikel blog.' },
      { status: 500 }
    );
  }
}
