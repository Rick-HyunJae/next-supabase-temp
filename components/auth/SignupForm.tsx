'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { getPasswordStrength, STRENGTH_LABEL, STRENGTH_COLOR } from '@/lib/utils/password'
import { Brand } from '@/components/ui/Brand'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TextInput } from '@/components/ui/TextInput'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Divider } from '@/components/ui/Divider'
import { SocialStack } from '@/components/ui/SocialStack'
import { TextLink } from '@/components/ui/TextLink'

export function SignupForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const strength = getPasswordStrength(password)
  const passwordsMatch = password.length > 0 && password === confirm
  const passwordMismatch = confirm.length > 0 && password !== confirm

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!agreed) { setError('이용약관에 동의해 주세요.'); return }
    if (password !== confirm) { setError('비밀번호가 일치하지 않습니다.'); return }
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getURL('/auth/callback') },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    if (data.session) {
      router.push('/welcome')
      router.refresh()
    } else {
      router.push(`/verify?email=${encodeURIComponent(email)}`)
    }
  }

  return (
    <div className="flex flex-col gap-6 w-full" style={{ maxWidth: 372 }}>
      <div>
        <div className="md:hidden" style={{ marginBottom: 18 }}><Brand /></div>
        <Eyebrow>회원가입</Eyebrow>
        <h1 style={{ margin: '8px 0 0', fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          계정 만들기
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextInput
          id="email"
          label="이메일"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <div className="flex flex-col gap-1.5">
          <TextInput
            id="password"
            label="비밀번호"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          {/* 강도 미터 */}
          {password.length > 0 && (
            <div className="flex flex-col gap-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(level => (
                  <div
                    key={level}
                    className="flex-1 h-1 rounded-full transition-all duration-300"
                    style={{
                      background: strength >= level ? STRENGTH_COLOR[strength] : 'var(--line-strong)',
                    }}
                  />
                ))}
              </div>
              <p className="text-xs" style={{ color: STRENGTH_COLOR[strength] as string }}>
                {STRENGTH_LABEL[strength]}
              </p>
            </div>
          )}
        </div>

        <TextInput
          id="confirm"
          label="비밀번호 확인"
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
          state={passwordMismatch ? 'error' : passwordsMatch ? 'valid' : 'idle'}
          hint={passwordMismatch ? '비밀번호가 일치하지 않습니다.' : undefined}
        />

        <Checkbox
          checked={agreed}
          onChange={setAgreed}
          error={!!error && !agreed}
        >
          이용약관 및 개인정보 처리방침에 동의합니다
        </Checkbox>

        {error && (
          <p className="text-xs" style={{ color: 'var(--danger)' }}>{error}</p>
        )}

        <Button type="submit" variant="primary" full loading={loading}>
          회원가입
        </Button>
      </form>

      <Divider />
      <SocialStack />

      <p className="text-center text-sm" style={{ color: 'var(--muted)' }}>
        이미 계정이 있으신가요?{' '}
        <TextLink href="/login">로그인</TextLink>
      </p>
    </div>
  )
}
