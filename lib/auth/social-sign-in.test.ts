import { describe, it, expect, vi } from 'vitest'
import { socialSignIn } from './social-sign-in'

function fakeClient(result: { error: { message: string } | null }) {
  return {
    auth: { signInWithOAuth: vi.fn().mockResolvedValue(result) },
  } as never
}

describe('socialSignIn', () => {
  it('에러가 있으면 onError를 메시지와 함께 호출한다', async () => {
    const onError = vi.fn()
    await socialSignIn(
      fakeClient({ error: { message: 'provider not enabled' } }),
      'kakao',
      'http://x/cb',
      onError,
    )
    expect(onError).toHaveBeenCalledWith('provider not enabled')
  })

  it('에러가 없으면 onError를 호출하지 않는다', async () => {
    const onError = vi.fn()
    await socialSignIn(
      fakeClient({ error: null }),
      'google',
      'http://x/cb',
      onError,
    )
    expect(onError).not.toHaveBeenCalled()
  })
})
