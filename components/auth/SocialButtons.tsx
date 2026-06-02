'use client'

import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'

async function signInWith(provider: 'google' | 'kakao') {
  const supabase = createClient()
  await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: getURL('/auth/callback') },
  })
}

export function SocialButtons() {
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => signInWith('google')}
        className="h-10 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
      >
        Google로 계속하기
      </button>
      <button
        type="button"
        onClick={() => signInWith('kakao')}
        className="h-10 rounded-md bg-[#FEE500] text-sm font-medium text-[#3C1E1E] transition-colors hover:brightness-95"
      >
        카카오로 계속하기
      </button>
      <a
        href="/auth/naver"
        className="flex h-10 items-center justify-center rounded-md bg-[#03C75A] text-sm font-medium text-white transition-colors hover:brightness-95"
      >
        네이버로 계속하기
      </a>
    </div>
  )
}
