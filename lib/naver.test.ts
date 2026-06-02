import { describe, it, expect } from 'vitest'
import { buildNaverAuthorizeUrl } from './naver'

describe('buildNaverAuthorizeUrl', () => {
  it('네이버 인가 엔드포인트와 필수 쿼리 파라미터를 포함한다', () => {
    const url = buildNaverAuthorizeUrl({
      clientId: 'CID',
      callbackUrl: 'http://localhost:3000/auth/callback/naver',
      state: 'STATE123',
    })
    const parsed = new URL(url)
    expect(parsed.origin + parsed.pathname).toBe(
      'https://nid.naver.com/oauth2.0/authorize',
    )
    expect(parsed.searchParams.get('response_type')).toBe('code')
    expect(parsed.searchParams.get('client_id')).toBe('CID')
    expect(parsed.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/auth/callback/naver',
    )
    expect(parsed.searchParams.get('state')).toBe('STATE123')
  })
})
