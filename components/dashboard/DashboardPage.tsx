'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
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

// delta는 데스크탑만 표시, 모바일은 미표시 (SOURCE)
const STATS = [
  { label: '활성 프로젝트', value: '3', delta: '+1 이번 주' },
  { label: '이번 주 작업', value: '12', delta: '+4' },
  { label: '협업 멤버', value: '5', delta: '변동 없음' },
]

const ACTIVITIES = [
  { title: '온보딩 플로우 정리', tag: '디자인', date: '2시간 전' },
  { title: 'OAuth 연동 테스트', tag: '개발', date: '어제' },
  { title: '랜딩 카피 초안', tag: '문서', date: '2일 전' },
  { title: '주간 회고 메모', tag: '노트', date: '3일 전' },
]

// SOURCE의 muted TextLink 스타일 (전체 보기 / 로그아웃) — 공유 TextLink 회귀를 피하려 인라인 사용
const mutedLinkStyle: React.CSSProperties = {
  fontSize: 13,
  color: 'var(--muted)',
  textDecoration: 'underline',
  textDecorationColor: 'var(--line)',
  textUnderlineOffset: 3,
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
}

function ActivityRow({
  title,
  tag,
  date,
  last,
}: {
  title: string
  tag: string
  date: string
  last: boolean
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '13px 18px',
        borderBottom: last ? 'none' : '1px solid var(--line)',
      }}
    >
      <span
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          background: 'var(--bg)',
          border: '1px solid var(--line)',
          display: 'grid',
          placeItems: 'center',
          flex: '0 0 auto',
          color: 'var(--muted)',
          fontFamily: 'var(--mono)',
          fontSize: 12,
        }}
      >
        {tag[0]}
      </span>
      <span
        style={{
          flex: 1,
          fontSize: 14.5,
          color: 'var(--ink)',
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </span>
      <span
        style={{
          fontFamily: 'var(--mono)',
          fontSize: 11,
          color: 'var(--muted)',
          padding: '3px 9px',
          borderRadius: 999,
          border: '1px solid var(--line)',
          flex: '0 0 auto',
        }}
      >
        {tag}
      </span>
      <span
        style={{
          fontSize: 12.5,
          color: 'var(--muted)',
          width: 56,
          textAlign: 'right',
          flex: '0 0 auto',
        }}
      >
        {date}
      </span>
    </div>
  )
}

export function DashboardPage({ user }: DashboardPageProps) {
  const router = useRouter()
  const initial = (user.email?.[0] ?? 'S').toUpperCase()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      {/* ===================== 데스크탑 (≥768px) ===================== */}
      <div className="hidden md:flex" style={{ height: '100vh', background: 'var(--bg)' }}>
        <aside
          style={{
            width: 212,
            flex: '0 0 auto',
            borderRight: '1px solid var(--line)',
            background: 'var(--surface)',
            padding: '20px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ padding: '2px 6px 16px' }}>
            <Brand size={24} />
          </div>
          {NAV_ITEMS.map(item => (
            <button
              key={item.label}
              type="button"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 10,
                fontSize: 14.5,
                fontWeight: item.active ? 600 : 500,
                color: item.active ? 'var(--accent-text)' : 'var(--ink-soft)',
                background: item.active ? 'var(--accent-soft)' : 'transparent',
                cursor: 'pointer',
                border: 'none',
                textAlign: 'left',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 3,
                  flex: '0 0 auto',
                  background: item.active ? 'var(--accent)' : 'var(--line-strong)',
                }}
              />
              {item.label}
            </button>
          ))}
          <div
            style={{
              marginTop: 'auto',
              borderTop: '1px solid var(--line)',
              paddingTop: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  flex: '0 0 auto',
                  background: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {initial}
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  color: 'var(--ink-soft)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              style={{ ...mutedLinkStyle, fontWeight: 500, textAlign: 'left' }}
            >
              로그아웃
            </button>
          </div>
        </aside>

        <main
          className="stagger"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '28px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            overflow: 'hidden',
          }}
        >
          <div
            className="rise"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}
          >
            <div>
              <Eyebrow>2026년 6월 3일 화요일</Eyebrow>
              <h1
                style={{
                  margin: '8px 0 0',
                  fontSize: 28,
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  color: 'var(--ink)',
                }}
              >
                다시 오신 걸 환영해요 👋
              </h1>
            </div>
            <Button variant="primary" style={{ height: 44 }}>
              + 새 프로젝트
            </Button>
          </div>

          <div
            className="rise"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}
          >
            {STATS.map(stat => (
              <div
                key={stat.label}
                style={{
                  borderRadius: 14,
                  border: '1px solid var(--line)',
                  background: 'var(--surface)',
                  padding: '16px 18px',
                  boxShadow: '0 1px 2px rgba(20,18,15,0.04)',
                }}
              >
                <Eyebrow>{stat.label}</Eyebrow>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                  <span
                    style={{
                      fontSize: 30,
                      fontWeight: 600,
                      letterSpacing: '-0.03em',
                      color: 'var(--ink)',
                    }}
                  >
                    {stat.value}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{stat.delta}</span>
                </div>
              </div>
            ))}
          </div>

          <div
            className="rise"
            style={{
              flex: 1,
              minHeight: 0,
              borderRadius: 16,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 1px 2px rgba(20,18,15,0.04)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 18px',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>최근 활동</span>
              <button type="button" style={mutedLinkStyle}>
                전체 보기
              </button>
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
              {ACTIVITIES.map((item, i) => (
                <ActivityRow
                  key={item.title}
                  title={item.title}
                  tag={item.tag}
                  date={item.date}
                  last={i === ACTIVITIES.length - 1}
                />
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* ===================== 모바일 (<768px) ===================== */}
      <div className="flex md:hidden flex-col" style={{ height: '100vh', background: 'var(--bg)' }}>
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 20px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <Brand size={23} />
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--accent)',
              color: 'var(--accent-ink)',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {initial}
          </span>
        </header>

        <div
          className="stagger"
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            padding: '20px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div className="rise">
            <Eyebrow>2026년 6월 3일</Eyebrow>
            <h1
              style={{
                margin: '6px 0 0',
                fontSize: 24,
                fontWeight: 600,
                letterSpacing: '-0.03em',
                color: 'var(--ink)',
              }}
            >
              다시 오신 걸 환영해요 👋
            </h1>
          </div>

          <div className="rise">
            <Button variant="primary" full>
              + 새 프로젝트
            </Button>
          </div>

          <div className="rise" style={{ display: 'flex', gap: 10 }}>
            {STATS.map(stat => (
              <div
                key={stat.label}
                style={{
                  flex: 1,
                  borderRadius: 13,
                  border: '1px solid var(--line)',
                  background: 'var(--surface)',
                  padding: '12px 12px',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--mono)',
                    fontSize: 9.5,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: 'var(--muted)',
                    lineHeight: 1.3,
                  }}
                >
                  {stat.label}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 600,
                    letterSpacing: '-0.03em',
                    color: 'var(--ink)',
                    marginTop: 6,
                  }}
                >
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div
            className="rise"
            style={{
              borderRadius: 16,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>최근 활동</span>
              <button type="button" style={mutedLinkStyle}>
                전체 보기
              </button>
            </div>
            {ACTIVITIES.map((item, i) => (
              <ActivityRow
                key={item.title}
                title={item.title}
                tag={item.tag}
                date={item.date}
                last={i === ACTIVITIES.length - 1}
              />
            ))}
          </div>
        </div>

        <nav
          style={{
            flex: '0 0 auto',
            display: 'flex',
            borderTop: '1px solid var(--line)',
            background: 'var(--surface)',
            paddingBottom: 8,
          }}
        >
          {NAV_ITEMS.map(item => (
            <button
              key={item.label}
              type="button"
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                padding: '10px 0 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                color: item.active ? 'var(--accent-text)' : 'var(--muted)',
                fontSize: 11,
                fontWeight: item.active ? 600 : 500,
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 6,
                  background: item.active ? 'var(--accent)' : 'transparent',
                  border: item.active ? 'none' : '1.5px solid var(--line-strong)',
                }}
              />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  )
}
