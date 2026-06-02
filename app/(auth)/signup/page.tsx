import { AuthPanel } from '@/components/auth/AuthPanel'
import { SignupForm } from '@/components/auth/SignupForm'

const PANEL_POINTS = [
  '신용카드 없이 무료 시작',
  '구글·카카오·네이버 지원',
  '언제든 해지 가능',
]

export default function SignupPage() {
  return (
    <div className="grid min-h-screen md:grid-cols-[1fr_1.05fr]">
      <AuthPanel headline={'30초면\n충분합니다.'} points={PANEL_POINTS} />
      <main className="flex items-start md:items-center justify-center p-6 md:p-12" style={{ background: 'var(--bg)' }}>
        <SignupForm />
      </main>
    </div>
  )
}
