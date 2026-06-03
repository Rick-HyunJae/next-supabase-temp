import { describe, it, expect, vi } from 'vitest'
import { buildNaverAuthorizeUrl, resolveNaverUser } from './naver'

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

type FakeUser = {
  id: string
  email: string
  user_metadata?: Record<string, unknown>
}

function fakeAdmin(opts: {
  users?: FakeUser[]
  listError?: { message: string } | null
}) {
  const createUser = vi.fn().mockResolvedValue({ error: null })
  const updateUserById = vi.fn().mockResolvedValue({ error: null })
  const listUsers = vi.fn().mockResolvedValue({
    data: { users: opts.users ?? [] },
    error: opts.listError ?? null,
  })
  return {
    createUser,
    updateUserById,
    listUsers,
    client: { auth: { admin: { listUsers, createUser, updateUserById } } } as never,
  }
}

describe('resolveNaverUser', () => {
  const profile = {
    id: 'NAVER_1',
    email: 'user@naver.com',
    name: '홍길동',
    nickname: '길동',
  }

  it('이메일이 처음이면 provider=naver로 신규 생성한다', async () => {
    const admin = fakeAdmin({ users: [] })
    const result = await resolveNaverUser(admin.client, profile)

    expect(result).toEqual({ email: 'user@naver.com' })
    expect(admin.createUser).toHaveBeenCalledWith({
      email: 'user@naver.com',
      email_confirm: true,
      user_metadata: { provider: 'naver', naver_id: 'NAVER_1', full_name: '홍길동' },
    })
    expect(admin.updateUserById).not.toHaveBeenCalled()
  })

  it('같은 이메일의 기존 유저가 있으면 재사용하고 naver_id만 병합한다 (provider 미덮어쓰기)', async () => {
    const admin = fakeAdmin({
      users: [
        { id: 'U1', email: 'user@naver.com', user_metadata: { provider: 'email' } },
      ],
    })
    const result = await resolveNaverUser(admin.client, profile)

    expect(result).toEqual({ email: 'user@naver.com' })
    expect(admin.updateUserById).toHaveBeenCalledWith('U1', {
      user_metadata: { provider: 'email', naver_id: 'NAVER_1' },
    })
    expect(admin.createUser).not.toHaveBeenCalled()
  })

  it('listUsers 실패 시 에러를 반환한다', async () => {
    const admin = fakeAdmin({ listError: { message: 'boom' } })
    const result = await resolveNaverUser(admin.client, profile)

    expect(result).toEqual({ error: 'boom' })
    expect(admin.createUser).not.toHaveBeenCalled()
    expect(admin.updateUserById).not.toHaveBeenCalled()
  })
})
