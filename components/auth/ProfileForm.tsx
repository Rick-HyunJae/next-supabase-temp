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
        const payload = {
          id: user.id,
          nickname: nickname.trim(),
          bio: bio.trim() || null,
          use_case: useCase,
          updated_at: new Date().toISOString(),
        }
        // profiles 테이블 타입이 아직 생성되지 않아 느슨하게 캐스팅한다
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await supabase.from('profiles').upsert(payload as any)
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
      <div className="flex flex-col gap-2 text-center">
        <Eyebrow>거의 다 됐어요</Eyebrow>
        <h1 style={{ margin: '8px 0 0', fontSize: 24, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          프로필을 설정해 주세요
        </h1>
        <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--ink-soft)' }}>
          나중에 설정에서 언제든 바꿀 수 있어요.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* 아바타 */}
        <div className="flex items-center" style={{ gap: 14 }}>
          <span
            className="grid place-items-center shrink-0"
            style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 600, fontSize: 24 }}
          >
            {initials}
          </span>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>프로필 사진</span>
            <TextLink className="text-sm">사진 업로드</TextLink>
          </div>
        </div>

        <TextInput
          id="nickname"
          label="닉네임"
          placeholder="2자 이상"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          state={error && !nicknameValid ? 'error' : nicknameValid ? 'valid' : 'idle'}
          hint={error && !nicknameValid ? error : undefined}
          required
        />

        <TextInput
          id="bio"
          label="한 줄 소개 (선택)"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="예) 사이드 프로젝트 빌더"
        />

        <div className="flex flex-col gap-2">
          <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>어떤 용도로 쓰시나요? (선택)</span>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map(uc => (
              <button
                key={uc}
                type="button"
                onClick={() => setUseCase(prev => (prev === uc ? null : uc))}
                className={`chip${useCase === uc ? ' is-active' : ''}`}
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
