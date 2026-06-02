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
