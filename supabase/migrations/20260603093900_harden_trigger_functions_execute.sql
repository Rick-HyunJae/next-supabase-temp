-- 트리거 함수는 RPC로 직접 호출될 필요가 없음 → EXECUTE 회수 (SECURITY DEFINER 노출 방지)
-- supabase advisor: anon/authenticated_security_definer_function_executable 대응
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_updated_at() from public, anon, authenticated;
