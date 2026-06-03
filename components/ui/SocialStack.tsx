'use client'

import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { socialSignIn } from '@/lib/auth/social-sign-in'
import { GoogleMark, KakaoMark, NaverMark } from '@/components/icons'

async function signInWith(provider: 'google' | 'kakao') {
  const supabase = createClient()
  await socialSignIn(supabase, provider, getURL('/auth/callback'), (message) => {
    window.location.href = `/login?error=${encodeURIComponent(message)}`
  })
}

export function SocialStack() {
  return (
    <div className="flex flex-col" style={{ gap: 9 }}>
      <button type="button" onClick={() => signInWith('google')} className="social-btn social-btn--google">
        <GoogleMark />
        Google로 계속하기
      </button>
      <button type="button" onClick={() => signInWith('kakao')} className="social-btn social-btn--kakao">
        <KakaoMark />
        카카오로 계속하기
      </button>
      <a href="/auth/naver" className="social-btn social-btn--naver">
        <NaverMark />
        네이버로 계속하기
      </a>
    </div>
  )
}
