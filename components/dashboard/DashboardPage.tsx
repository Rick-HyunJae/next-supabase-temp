'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TextLink } from '@/components/ui/TextLink'
import type { User } from '@supabase/supabase-js'

interface DashboardPageProps {
  user: User
}

const NAV_ITEMS = [
  { label: '대시보드', active: true },
  { label: '프로젝트', active: false },
  { label: '활동', active: false },
  { label: '설정', active: false },
]

const STATS = [
  { label: '활성 프로젝트', value: '3' },
  { label: '이번 주 작업', value: '12' },
  { label: '협업 멤버', value: '5' },
]

const ACTIVITIES = [
  { title: '온보딩 플로우 정리', tag: '디자인', date: '2시간 전' },
  { title: 'OAuth 연동 테스트', tag: '개발', date: '어제' },
  { title: '랜딩 카피 초안', tag: '문서', date: '2일 전' },
  { title: '주간 회고 메모', tag: '노트', date: '3일 전' },
]

const TAG_COLORS: Record<string, string> = {
  디자인: 'var(--accent-soft)',
  개발: 'rgba(31,157,99,0.12)',
  문서: 'rgba(245,158,11,0.12)',
  노트: 'var(--chrome)',
}

export function DashboardPage({ user }: DashboardPageProps) {
  const router = useRouter()
  const initials = (user.email ?? '?').slice(0, 2).toUpperCase()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--app-bg)' }}>
      {/* 사이드바 (데스크탑) */}
      <aside
        className="hidden md:flex flex-col justify-between py-6 px-4"
        style={{
          width: 212,
          background: 'var(--surface)',
          borderRight: '1px solid var(--line)',
          flexShrink: 0,
        }}
      >
        <div className="flex flex-col gap-8">
          <Brand />
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.label}
                type="button"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-left transition-all"
                style={{
                  background: item.active ? 'var(--accent-soft)' : 'transparent',
                  color: item.active ? 'var(--accent-text)' : 'var(--ink-soft)',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* 사용자 섹션 */}
        <div
          className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: 'var(--chrome)', border: '1px solid var(--line)' }}
        >
          <div
            className="flex items-center justify-center rounded-full text-xs font-semibold shrink-0"
            style={{
              width: 32,
              height: 32,
              background: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            {initials}
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden">
            <p className="text-xs font-medium truncate" style={{ color: 'var(--ink)' }}>
              {user.email}
            </p>
            <TextLink onClick={handleLogout}>로그아웃</TextLink>
          </div>
        </div>
      </aside>

      {/* 메인 */}
      <main className="flex flex-1 flex-col p-6 md:p-8 gap-6">
        {/* 모바일 헤더 */}
        <div className="flex items-center justify-between md:hidden">
          <Brand />
          <div
            className="flex items-center justify-center rounded-full text-xs font-semibold"
            style={{
              width: 32,
              height: 32,
              background: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            {initials}
          </div>
        </div>

        {/* 헤더 row */}
        <div className="flex items-end justify-between">
          <div>
            <Eyebrow>2026년 6월 3일 화요일</Eyebrow>
            <h1 style={{ margin: '8px 0 0', fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              다시 오신 걸 환영해요 👋
            </h1>
          </div>
          <Button variant="primary">+ 새 프로젝트</Button>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STATS.map(stat => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 rounded-2xl p-5"
              style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
            >
              <p className="text-sm" style={{ color: 'var(--muted)' }}>{stat.label}</p>
              <p className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* 최근 활동 */}
        <div
          className="flex flex-col gap-4 rounded-2xl p-5"
          style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
        >
          <h2 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>최근 활동</h2>
          <div className="flex flex-col gap-3">
            {ACTIVITIES.map(item => (
              <div key={item.title} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-center rounded-full shrink-0"
                    style={{
                      width: 32,
                      height: 32,
                      background: TAG_COLORS[item.tag] ?? 'var(--chrome)',
                    }}
                  >
                    <span className="text-xs">◆</span>
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{item.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      background: TAG_COLORS[item.tag] ?? 'var(--chrome)',
                      color: 'var(--ink-soft)',
                    }}
                  >
                    {item.tag}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 모바일 하단 탭바 */}
      <nav
        className="fixed bottom-0 left-0 right-0 flex md:hidden justify-around py-3 px-4"
        style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)' }}
      >
        {NAV_ITEMS.map(item => (
          <button
            key={item.label}
            type="button"
            className="text-xs font-medium px-3 py-1"
            style={{ color: item.active ? 'var(--accent)' : 'var(--muted)' }}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
