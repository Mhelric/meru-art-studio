-- =============================================================================
-- MERU ART STUDIO — PHASE 11: POST-AUDIT FOLLOW-UP HARDENING (2026-11-23)
-- Addresses two low/info findings from the 2026-11-22 security audit:
--   1. LOW-1  — get_commission_storage_paths(uuid) was reachable by the `anon`
--               role (it executed its body and returned "Unauthorized" from the
--               internal is_artist_admin() guard, instead of being blocked at the
--               grant layer like every other Phase-10 RPC). Revoke anon execute
--               so the function is unreachable without an authenticated session.
--   2. INFO-1 — submit_client_review(uuid, jsonb) stored the client-supplied
--               review_payload verbatim with no shape/size validation. Add a
--               strict JSON-object check and an 8 KB size bound. Body is otherwise
--               byte-for-byte identical to the Phase-10 definition.
-- Safe to re-run (idempotent): revoke is a no-op if already revoked, and the
-- function is replaced with CREATE OR REPLACE.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. LOW-1 — Remove anon reachability of the admin-only storage-path enumerator
-- -----------------------------------------------------------------------------
revoke execute on function public.get_commission_storage_paths(uuid) from public, anon;
-- (authenticated keeps execute; the internal is_artist_admin() guard is unchanged)
grant execute on function public.get_commission_storage_paths(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 2. INFO-1 — Validate & bound the client review payload
-- -----------------------------------------------------------------------------
create or replace function public.submit_client_review(
  target_commission_id uuid,
  review_payload jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client_id uuid;
  v_stage public.commission_stage;
  v_final_paid boolean;
  v_deposit_paid boolean;
  v_payment_split public.payment_split_mode;
begin
  select client_id, status_stage, final_paid, deposit_paid, payment_split
  into v_client_id, v_stage, v_final_paid, v_deposit_paid, v_payment_split
  from public.commissions
  where id = target_commission_id;

  if v_client_id is null then
    raise exception 'Commission not found';
  end if;

  if auth.uid() is null or (auth.uid() <> v_client_id and not public.is_artist_admin()) then
    raise exception 'Unauthorized to review this commission';
  end if;

  -- INFO-1 hardening: review_json must be a JSON object and must stay bounded.
  if review_payload is null or jsonb_typeof(review_payload) <> 'object' then
    raise exception 'Invalid review payload: a JSON object is required.';
  end if;
  if pg_column_size(review_payload) > 8192 then
    raise exception 'Review payload exceeds the maximum allowed size (8 KB).';
  end if;

  if not public.is_artist_admin() then
    if v_stage not in ('lineart_coloring', 'completed') then
      raise exception 'Commission cannot be completed or reviewed from stage %', v_stage;
    end if;

    if not (coalesce(v_final_paid, false) or (v_payment_split = '100_upfront' and coalesce(v_deposit_paid, false))) then
      raise exception 'Full payment verification is required before completing this commission.';
    end if;
  end if;

  perform set_config('app.authorized_rpc', 'true', true);

  update public.wip_uploads
  set approved_by_client = true
  where commission_id = target_commission_id;

  update public.commissions
  set
    status_stage = 'completed'::public.commission_stage,
    progress = 100,
    sketch_approved = true,
    review_json = review_payload,
    updated_at = now()
  where id = target_commission_id;
end;
$$;

-- Must revoke from PUBLIC too: a PUBLIC grant still lets anon execute after `revoke ... from anon`.
revoke execute on function public.submit_client_review(uuid, jsonb) from public, anon;
grant execute on function public.submit_client_review(uuid, jsonb) to authenticated;
