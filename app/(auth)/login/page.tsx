import { Suspense } from 'react'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { LoginForm } from '@/components/auth/LoginForm'

const PANEL_POINTS = [
  '30초 안에 가입하고 바로 시작할 수 있어요.',
  'Google, 카카오, 네이버로 간편 로그인.',
  '내 아이디어를 제품으로 만드는 가장 빠른 방법.',
]

export default function LoginPage() {
  return (
    <div className="grid min-h-screen" style={{ gridTemplateColumns: '1fr 1.05fr' }}>
      <AuthPanel headline={"다시 만나서\n반가워요."} points={PANEL_POINTS} />
      <main className="flex items-center justify-center p-8 md:p-12">
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  )
}
