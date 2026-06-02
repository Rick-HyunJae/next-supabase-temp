'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TextInput } from '@/components/ui/TextInput'
import { Button } from '@/components/ui/Button'
import { Divider } from '@/components/ui/Divider'
import { SocialStack } from '@/components/ui/SocialStack'
import { TextLink } from '@/components/ui/TextLink'
import { AlertCircle } from '@/components/icons'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(searchParams.get('error'))
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    router.push('/')
    router.refresh()
  }

  return (
    <div className="w-full" style={{ maxWidth: 372 }}>
      <div className="md:hidden" style={{ marginBottom: 18 }}><Brand /></div>

      <Eyebrow>로그인</Eyebrow>
      <h1 style={{ margin: '8px 0 0', fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
        계정에 로그인
      </h1>

      {error && (
        <div
          className="flex items-center gap-2"
          style={{ marginTop: 16, padding: '11px 13px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid var(--danger-line)', color: 'var(--danger)', fontSize: 13.5 }}
        >
          <AlertCircle />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col" style={{ gap: 15, marginTop: 18 }}>
        <TextInput
          id="email"
          label="이메일"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
          required
          state={error ? 'error' : 'idle'}
        />
        <div>
          <div className="flex items-baseline justify-between" style={{ marginBottom: 7 }}>
            <label htmlFor="password" className="field-label" style={{ marginBottom: 0 }}>비밀번호</label>
            <TextLink href="/reset-password" className="text-xs">비밀번호 찾기</TextLink>
          </div>
          <TextInput
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="비밀번호 입력"
            required
            state={error ? 'error' : 'idle'}
          />
        </div>
        <Button type="submit" variant="primary" full loading={loading}>로그인</Button>
      </form>

      <div style={{ margin: '20px 0' }}><Divider /></div>
      <SocialStack />

      <p className="text-center" style={{ fontSize: 14, color: 'var(--ink-soft)', marginTop: 20 }}>
        아직 계정이 없으신가요?{' '}
        <TextLink href="/signup">회원가입</TextLink>
      </p>
    </div>
  )
}
