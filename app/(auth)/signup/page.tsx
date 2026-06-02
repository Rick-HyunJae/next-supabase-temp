import { AuthPanel } from '@/components/auth/AuthPanel'
import { SignupForm } from '@/components/auth/SignupForm'

const PANEL_POINTS = [
  '이메일 또는 소셜 계정으로 가입 가능.',
  '프로필 설정으로 맞춤 경험을 시작하세요.',
  '언제든지 계정을 삭제할 수 있어요.',
]

export default function SignupPage() {
  return (
    <div className="grid min-h-screen" style={{ gridTemplateColumns: '1fr 1.05fr' }}>
      <AuthPanel headline={"같이 만들어\n볼까요."} points={PANEL_POINTS} />
      <main className="flex items-center justify-center p-8 md:p-12">
        <SignupForm />
      </main>
    </div>
  )
}
