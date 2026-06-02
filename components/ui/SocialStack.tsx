'use client'

import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { GoogleMark, KakaoMark, NaverMark } from '@/components/icons'

async function signInWith(provider: 'google' | 'kakao') {
  const supabase = createClient()
  await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: getURL('/auth/callback') },
  })
}

const buttonBase: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  height: 44,
  width: '100%',
  borderRadius: 'var(--radius)',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
  border: 'none',
  transition: 'opacity 0.15s',
}

export function SocialStack() {
  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => signInWith('google')}
        style={{
          ...buttonBase,
          background: 'var(--surface)',
          color: 'var(--ink)',
          border: '1.5px solid var(--line-strong)',
        }}
      >
        <GoogleMark />
        Google로 계속하기
      </button>

      <button
        type="button"
        onClick={() => signInWith('kakao')}
        style={{ ...buttonBase, background: '#FEE500', color: '#3C1E1E' }}
      >
        <KakaoMark />
        카카오로 계속하기
      </button>

      <a
        href="/auth/naver"
        style={{ ...buttonBase, background: '#03C75A', color: '#FFFFFF', textDecoration: 'none' }}
      >
        <NaverMark />
        네이버로 계속하기
      </a>
    </div>
  )
}
