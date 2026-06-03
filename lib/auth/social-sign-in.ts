import type { SupabaseClient } from '@supabase/supabase-js'

export async function socialSignIn(
  supabase: SupabaseClient,
  provider: 'google' | 'kakao',
  redirectTo: string,
  onError: (message: string) => void,
): Promise<void> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  })
  if (error) onError(error.message)
}
