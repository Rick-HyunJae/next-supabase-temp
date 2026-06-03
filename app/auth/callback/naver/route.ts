import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { resolveNaverUser } from '@/lib/naver'

type NaverTokenResponse = {
  access_token?: string
  error?: string
  error_description?: string
}

type NaverProfileResponse = {
  response?: {
    id: string
    email?: string
    name?: string
    nickname?: string
  }
}

function loginError(origin: string, message: string) {
  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent(message)}`,
  )
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  // 1. state 검증 (CSRF 방지)
  const cookieStore = await cookies()
  const savedState = cookieStore.get('naver_oauth_state')?.value
  if (!state || !savedState || state !== savedState) {
    return loginError(origin, 'invalid_state')
  }
  if (!code) {
    return loginError(origin, 'missing_code')
  }

  // 2. 토큰 교환
  const tokenRes = await fetch(
    `https://nid.naver.com/oauth2.0/token?${new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.NAVER_CLIENT_ID!,
      client_secret: process.env.NAVER_CLIENT_SECRET!,
      code,
      state,
    }).toString()}`,
    { method: 'POST' },
  )
  const token = (await tokenRes.json()) as NaverTokenResponse
  if (!token.access_token) {
    return loginError(origin, token.error_description ?? 'token_exchange_failed')
  }

  // 3. 사용자 정보 조회
  const profileRes = await fetch('https://openapi.naver.com/v1/nid/me', {
    headers: { Authorization: `Bearer ${token.access_token}` },
  })
  const profile = (await profileRes.json()) as NaverProfileResponse
  const naverUser = profile.response
  if (!naverUser?.email) {
    return loginError(origin, 'no_email_from_naver')
  }
  // 4. verified-email 기반 자동 계정 연결 (먼저 등록된 계정 우선)
  const admin = createAdminClient()
  const resolved = await resolveNaverUser(admin, {
    id: naverUser.id,
    email: naverUser.email,
    name: naverUser.name,
    nickname: naverUser.nickname,
  })
  if ('error' in resolved) {
    return loginError(origin, resolved.error)
  }
  const { email } = resolved

  // 5. magiclink token_hash 생성 (브라우저 리다이렉트 대신 서버 검증에 사용)
  const { data: linkData, error: linkError } =
    await admin.auth.admin.generateLink({ type: 'magiclink', email })
  const tokenHash = linkData?.properties?.hashed_token
  if (linkError || !tokenHash) {
    return loginError(origin, linkError?.message ?? 'link_generation_failed')
  }

  // 6. 서버에서 OTP 검증 → 쿠키 세션 설정 (구글/카카오와 동일, URL 해시 없음)
  const supabase = await createClient()
  const { error: verifyError } = await supabase.auth.verifyOtp({
    type: 'magiclink',
    token_hash: tokenHash,
  })
  if (verifyError) {
    return loginError(origin, verifyError.message)
  }

  // 7. state 쿠키 정리 후 홈으로
  const response = NextResponse.redirect(`${origin}/`)
  response.cookies.delete('naver_oauth_state')
  return response
}
