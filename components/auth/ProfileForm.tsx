'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { TextInput } from '@/components/ui/TextInput'
import { TextLink } from '@/components/ui/TextLink'
import { Eyebrow } from '@/components/ui/Eyebrow'

const USE_CASES = ['개인 작업', '팀 협업', '학습 · 기록'] as const

export function ProfileForm() {
  const router = useRouter()
  const [nickname, setNickname] = useState('')
  const [bio, setBio] = useState('')
  const [useCase, setUseCase] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nicknameValid = nickname.trim().length >= 2
  const initials = nickname.trim().slice(0, 2).toUpperCase() || '?'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nicknameValid) {
      setError('닉네임은 2자 이상 입력해 주세요.')
      return
    }
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await supabase.from('profiles').upsert({
          id: user.id,
          nickname: nickname.trim(),
          bio: bio.trim() || null,
          use_case: useCase,
          updated_at: new Date().toISOString(),
        } as any)
      } catch {
        // profiles 테이블 없으면 무시
      }
    }
    router.push('/')
    router.refresh()
  }

  function handleSkip() {
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6 w-full" style={{ maxWidth: 392 }}>
      <div className="flex flex-col gap-2">
        <Eyebrow>프로필 설정</Eyebrow>
        <h1 className="text-2xl font-bold leading-tight" style={{ color: 'var(--ink)' }}>
          안녕하세요!<br />프로필을 완성해 보세요.
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* 아바타 */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-full text-base font-semibold shrink-0"
            style={{
              width: 60,
              height: 60,
              background: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            {initials}
          </div>
          <TextLink>사진 업로드</TextLink>
        </div>

        <TextInput
          id="nickname"
          label="닉네임"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          state={error && !nicknameValid ? 'error' : nicknameValid ? 'valid' : 'idle'}
          hint={error && !nicknameValid ? error : undefined}
          required
        />

        <TextInput
          id="bio"
          label="한 줄 소개"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="선택 사항"
        />

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--ink-soft)' }}>
            사용 목적
          </label>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map(uc => (
              <button
                key={uc}
                type="button"
                onClick={() => setUseCase(prev => prev === uc ? null : uc)}
                className="rounded-full px-4 py-2 text-sm font-medium transition-all"
                style={{
                  background: useCase === uc ? 'var(--accent-soft)' : 'var(--chrome)',
                  color: useCase === uc ? 'var(--accent-text)' : 'var(--ink-soft)',
                  border: `1.5px solid ${useCase === uc ? 'var(--accent)' : 'var(--line)'}`,
                }}
              >
                {uc}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" variant="primary" full loading={loading}>
          시작하기
        </Button>
      </form>

      <div className="text-center">
        <TextLink onClick={handleSkip}>나중에 할게요</TextLink>
      </div>
    </div>
  )
}
