import Link from 'next/link'
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'

const NAV_ITEMS = ['제품', '기능', '요금', '문서']

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 sticky top-0 z-10"
        style={{ background: 'var(--chrome)', borderBottom: '1px solid var(--line)' }}
      >
        <Brand />
        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map(item => (
            <a
              key={item}
              href="#"
              className="text-sm transition-colors"
              style={{ color: 'var(--ink-soft)' }}
            >
              {item}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" href="/login">로그인</Button>
          <Button variant="primary" href="/signup">무료로 시작하기</Button>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 md:py-24 text-center gap-7">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
          style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent-soft)' }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: 'var(--accent)' }}
          />
          <Eyebrow>지금 바로 시작하세요</Eyebrow>
        </div>

        <h1
          className="max-w-2xl text-4xl md:text-5xl font-bold leading-tight"
          style={{ color: 'var(--ink)', letterSpacing: '-0.025em' }}
        >
          아이디어를 제품으로,<br />
          가입은 30초 만에.
        </h1>

        <p className="max-w-md text-base md:text-lg" style={{ color: 'var(--muted)' }}>
          Side는 여러분의 아이디어를 현실로 만들어주는
          가장 빠른 방법입니다.
        </p>

        <div className="flex items-center gap-3">
          <Button variant="primary" href="/signup">무료로 시작하기</Button>
          <Button variant="secondary" href="/login">로그인</Button>
        </div>

        {/* Product Mock */}
        <div
          className="mt-4 w-full overflow-hidden shadow-2xl"
          style={{
            maxWidth: 800,
            borderRadius: 16,
            border: '1px solid var(--line)',
          }}
        >
          {/* 브라우저 크롬 */}
          <div
            className="flex items-center gap-1.5 px-4 py-3"
            style={{ background: 'var(--chrome)', borderBottom: '1px solid var(--line)' }}
          >
            <span className="h-3 w-3 rounded-full" style={{ background: '#FF5F57' }} />
            <span className="h-3 w-3 rounded-full" style={{ background: '#FEBC2E' }} />
            <span className="h-3 w-3 rounded-full" style={{ background: '#28C840' }} />
            <div
              className="ml-4 flex-1 rounded-md px-3 py-1 text-xs"
              style={{ background: 'var(--line)', color: 'var(--muted)', maxWidth: 200 }}
            >
              app.side.dev
            </div>
          </div>
          {/* 앱 목업 */}
          <div
            className="flex items-center justify-center"
            style={{ height: 320, background: 'var(--app-bg)' }}
          >
            <div className="flex flex-col items-center gap-3 opacity-40">
              <div className="h-8 w-8 rounded-md" style={{ background: 'var(--ink)' }} />
              <p className="text-xs" style={{ color: 'var(--muted)' }}>앱 미리보기</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
