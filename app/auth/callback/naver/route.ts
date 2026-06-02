import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'
import { getURL } from '@/lib/supabase/redirect-url'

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
  const email = naverUser.email

  // 4. Supabase 유저 upsert
  const admin = createAdminClient()
  const { data: list, error: listError } = await admin.auth.admin.listUsers()
  if (listError) {
    return loginError(origin, listError.message)
  }
  const existing = list.users.find((u) => u.email === email)

  if (!existing) {
    const { error: createError } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: {
        provider: 'naver',
        naver_id: naverUser.id,
        full_name: naverUser.name ?? naverUser.nickname ?? null,
      },
    })
    if (createError) {
      return loginError(origin, createError.message)
    }
  }

  // 5. magiclink 생성 → 세션 발급용 리다이렉트
  const { data: linkData, error: linkError } =
    await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: { redirectTo: getURL('/auth/callback') },
    })
  if (linkError || !linkData.properties?.action_link) {
    return loginError(origin, linkError?.message ?? 'link_generation_failed')
  }

  // 6. state 쿠키 정리 후 action_link로 이동
  const response = NextResponse.redirect(linkData.properties.action_link)
  response.cookies.delete('naver_oauth_state')
  return response
}
