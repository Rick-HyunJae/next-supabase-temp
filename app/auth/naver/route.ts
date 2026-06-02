import { NextResponse } from 'next/server'
import { buildNaverAuthorizeUrl } from '@/lib/naver'

export async function GET() {
  const state = crypto.randomUUID()
  const authorizeUrl = buildNaverAuthorizeUrl({
    clientId: process.env.NAVER_CLIENT_ID!,
    callbackUrl: process.env.NAVER_CALLBACK_URL!,
    state,
  })

  const response = NextResponse.redirect(authorizeUrl)
  response.cookies.set('naver_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10,
  })
  return response
}
