import type { SupabaseClient } from '@supabase/supabase-js'

export type NaverAuthorizeParams = {
  clientId: string
  callbackUrl: string
  state: string
}

export function buildNaverAuthorizeUrl({
  clientId,
  callbackUrl,
  state,
}: NaverAuthorizeParams): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: callbackUrl,
    state,
  })
  return `https://nid.naver.com/oauth2.0/authorize?${params.toString()}`
}

export type NaverProfile = {
  id: string
  email: string
  name?: string
  nickname?: string
}

type ResolveResult = { email: string } | { error: string }

/**
 * 네이버 프로필을 Supabase 유저로 해소한다 (verified-email 기반 자동 계정 연결).
 * - 같은 이메일의 기존 유저가 있으면 그 계정을 재사용하고 naver_id만 메타데이터에 병합 기록한다.
 *   기존 인증수단/provider는 덮어쓰지 않는다 ("먼저 등록된 계정 우선").
 * - 없으면 provider='naver'로 신규 생성한다 (handle_new_user 트리거가 프로필을 자동 생성).
 * 네이버 이메일은 검증된 값이므로 자동 연결이 안전하다 (pre-account-takeover 방지 조건 충족).
 */
export async function resolveNaverUser(
  admin: SupabaseClient,
  naverUser: NaverProfile,
): Promise<ResolveResult> {
  const { data: list, error: listError } = await admin.auth.admin.listUsers()
  if (listError) {
    return { error: listError.message }
  }

  const existing = list.users.find((u) => u.email === naverUser.email)

  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      user_metadata: { ...existing.user_metadata, naver_id: naverUser.id },
    })
    if (error) {
      return { error: error.message }
    }
    return { email: naverUser.email }
  }

  const { error } = await admin.auth.admin.createUser({
    email: naverUser.email,
    email_confirm: true,
    user_metadata: {
      provider: 'naver',
      naver_id: naverUser.id,
      full_name: naverUser.name ?? naverUser.nickname ?? null,
    },
  })
  if (error) {
    return { error: error.message }
  }
  return { email: naverUser.email }
}
