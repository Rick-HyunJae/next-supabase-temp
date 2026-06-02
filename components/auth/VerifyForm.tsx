'use client'

import {
  useRef, useState, useCallback,
  type KeyboardEvent, type ClipboardEvent, type ChangeEvent,
} from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TextLink } from '@/components/ui/TextLink'

export function VerifyForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const [cells, setCells] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resent, setResent] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null))

  const handleChange = useCallback((idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1)
    setCells(prev => {
      const next = [...prev]
      next[idx] = val
      return next
    })
    if (val && idx < 5) refs.current[idx + 1]?.focus()
  }, [])

  const handleKeyDown = useCallback((idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !cells[idx] && idx > 0) {
      refs.current[idx - 1]?.focus()
    }
  }, [cells])

  const handlePaste = useCallback((e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = Array(6).fill('')
    text.split('').forEach((c, i) => { next[i] = c })
    setCells(next)
    refs.current[Math.min(text.length, 5)]?.focus()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const token = cells.join('')
    if (token.length < 6) return
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
    if (error) {
      setError(error.message)
      setCells(Array(6).fill(''))
      refs.current[0]?.focus()
      setLoading(false)
      return
    }
    router.push('/welcome')
    router.refresh()
  }

  async function handleResend() {
    if (resent) return
    const supabase = createClient()
    await supabase.auth.resend({ type: 'signup', email })
    setResent(true)
  }

  const isErrorState = !!error
  const code = cells.join('')

  return (
    <div className="flex flex-col items-center gap-6 w-full" style={{ maxWidth: 392 }}>
      {/* 아이콘 */}
      <div
        className="flex items-center justify-center rounded-full"
        style={{ width: 56, height: 56, background: 'var(--accent-soft)' }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M3 9l9 5.5L21 9" stroke="var(--accent)" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <Eyebrow>이메일 인증</Eyebrow>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>
          코드를 입력해 주세요
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--ink-soft)' }}>{email}</strong>로{' '}
          6자리 인증 코드를 보냈습니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4 w-full">
        <div className="flex gap-2">
          {cells.map((val, idx) => (
            <input
              key={idx}
              ref={el => { refs.current[idx] = el }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={val}
              onChange={e => handleChange(idx, e)}
              onKeyDown={e => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className="text-center text-lg font-semibold focus:outline-none"
              style={{
                width: 48,
                height: 56,
                borderRadius: 'var(--radius)',
                border: `1.5px solid ${isErrorState ? 'var(--danger)' : val ? 'var(--accent)' : 'var(--line-strong)'}`,
                background: 'var(--surface)',
                color: 'var(--ink)',
              }}
            />
          ))}
        </div>

        {error && (
          <p className="text-sm" style={{ color: 'var(--danger)' }}>{error}</p>
        )}

        <Button type="submit" variant="primary" full loading={loading} disabled={code.length < 6}>
          인증하기
        </Button>
      </form>

      <TextLink onClick={handleResend} disabled={resent}>
        {resent ? '코드를 다시 보냈습니다 ✓' : '코드 재발송'}
      </TextLink>
    </div>
  )
}
