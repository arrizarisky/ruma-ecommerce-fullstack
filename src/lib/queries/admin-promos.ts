import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';
import type { AdminPromoDTO } from '@/types/promo';

export async function fetchAdminPromoCodesWithClient(
  supabase: SupabaseClient<Database>
): Promise<AdminPromoDTO[]> {
  const { data, error } = await supabase
    .from('promo_codes')
    .select(
      'id, code, title, description, discount_type, discount_value, max_discount_amount, min_purchase_amount, usage_limit, used_count, per_user_limit, new_user_only, starts_at, expires_at, is_active, created_at, updated_at'
    )
    .order('is_active', { ascending: false })
    .order('new_user_only', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error(
      '[queries/admin-promos] Failed loading promo codes:',
      error.message
    );
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    discount_type: row.discount_type,
    discount_value: row.discount_value,
    max_discount_amount: row.max_discount_amount,
    min_purchase_amount: row.min_purchase_amount,
    usage_limit: row.usage_limit,
    used_count: row.used_count,
    per_user_limit: row.per_user_limit,
    new_user_only: row.new_user_only,
    starts_at: row.starts_at,
    expires_at: row.expires_at,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}

export async function getAdminPromoCodes(): Promise<AdminPromoDTO[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return [];
  }

  return fetchAdminPromoCodesWithClient(supabase);
}
