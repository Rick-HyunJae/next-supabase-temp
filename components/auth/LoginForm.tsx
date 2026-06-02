'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { TextInput } from '@/components/ui/TextInput'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Divider } from '@/components/ui/Divider'
import { SocialStack } from '@/components/ui/SocialStack'
import { TextLink } from '@/components/ui/TextLink'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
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
    <div className="flex flex-col gap-6 w-full" style={{ maxWidth: 400 }}>
      <div className="flex flex-col gap-1">
        <Brand />
        <h1 className="mt-4 text-2xl font-bold" style={{ color: 'var(--ink)', letterSpacing: '-0.01em' }}>
          로그인
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          계정에 로그인하여 계속하세요.
        </p>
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
          state={error ? 'error' : 'idle'}
        />
        <TextInput
          id="password"
          label="비밀번호"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          state={error ? 'error' : 'idle'}
          hint={error ?? undefined}
        />
        <div className="flex items-center justify-between">
          <Checkbox checked={rememberMe} onChange={setRememberMe}>로그인 유지</Checkbox>
          <TextLink href="/reset-password">비밀번호 찾기</TextLink>
        </div>
        <Button type="submit" variant="primary" full loading={loading}>
          로그인
        </Button>
      </form>

      <Divider />
      <SocialStack />

      <p className="text-center text-sm" style={{ color: 'var(--muted)' }}>
        계정이 없으신가요?{' '}
        <TextLink href="/signup">회원가입</TextLink>
      </p>
    </div>
  )
}
