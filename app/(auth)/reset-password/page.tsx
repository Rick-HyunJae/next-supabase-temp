'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { AuthInput } from '@/components/auth/AuthInput'
import { SubmitButton } from '@/components/auth/SubmitButton'
import { FormError } from '@/components/auth/FormError'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getURL('/auth/callback'),
    })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold text-slate-900">비밀번호 재설정</h1>
        <p className="text-sm text-slate-500">
          가입한 이메일로 재설정 링크를 보냅니다
        </p>
      </div>

      {sent ? (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          재설정 이메일을 보냈습니다. 메일함을 확인하세요.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <AuthInput
            id="email"
            label="이메일"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <FormError message={error} />
          <SubmitButton disabled={loading}>
            {loading ? '보내는 중...' : '재설정 이메일 보내기'}
          </SubmitButton>
        </form>
      )}

      <p className="text-center text-sm text-slate-500">
        <Link href="/login" className="text-indigo-600 hover:underline">
          로그인으로 돌아가기
        </Link>
      </p>
    </div>
  )
}
