import { Suspense } from 'react'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { LoginForm } from '@/components/auth/LoginForm'

const PANEL_POINTS = [
  '이메일 또는 소셜 로그인',
  '어디서나 동기화되는 작업',
  '안전한 OAuth 인증',
]

export default function LoginPage() {
  return (
    <div className="grid min-h-screen md:grid-cols-[1fr_1.05fr]">
      <AuthPanel headline={'다시 만나서\n반가워요.'} points={PANEL_POINTS} />
      <main className="flex items-start md:items-center justify-center p-6 md:p-12" style={{ background: 'var(--bg)' }}>
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  )
}
