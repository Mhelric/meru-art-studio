-- =============================================================================
-- MERU ART STUDIO — Revoke PUBLIC execute on workflow RPCs (2026-11-23)
-- Phase 10 ran `revoke ... from anon`, but new functions get EXECUTE granted to
-- PUBLIC by default, so anon could still call them. Internal auth.uid() guards
-- blocked misuse, but these should be unreachable without a signed-in session.
-- =============================================================================

revoke execute on function public.transition_commission(uuid, text, integer) from public, anon;
revoke execute on function public.approve_wip(uuid) from public, anon;
revoke execute on function public.client_complete_commission(uuid) from public, anon;
revoke execute on function public.request_wip_revision(uuid, text, text) from public, anon;
revoke execute on function public.submit_client_review(uuid, jsonb) from public, anon;
revoke execute on function public.get_commission_storage_paths(uuid) from public, anon;

grant execute on function public.transition_commission(uuid, text, integer) to authenticated;
grant execute on function public.approve_wip(uuid) to authenticated;
grant execute on function public.client_complete_commission(uuid) to authenticated;
grant execute on function public.request_wip_revision(uuid, text, text) to authenticated;
grant execute on function public.submit_client_review(uuid, jsonb) to authenticated;
grant execute on function public.get_commission_storage_paths(uuid) to authenticated;
