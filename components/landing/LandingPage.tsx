import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'

const NAV_ITEMS = ['제품', '기능', '요금', '문서']

// 랜딩 히어로의 장식용 가짜 제품 목업 (데이터·동작 없음, SOURCE hifi-pages.jsx:6–41)
function ProductMock({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: compact ? 360 : 860,
        margin: '0 auto',
        borderRadius: 16,
        border: '1px solid var(--line)',
        background: 'var(--surface)',
        boxShadow:
          '0 30px 60px -28px rgba(20,18,15,0.35), 0 8px 20px -12px rgba(20,18,15,0.18)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: '10px 14px',
          borderBottom: '1px solid var(--line)',
        }}
      >
        {[0, 1, 2].map(i => (
          <span
            key={i}
            style={{ width: 9, height: 9, borderRadius: '50%', background: '#e7e3da' }}
          />
        ))}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '76px 1fr' : '120px 1fr',
          minHeight: compact ? 150 : 196,
        }}
      >
        <div
          style={{
            borderRight: '1px solid var(--line)',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
            background: 'var(--bg)',
          }}
        >
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              style={{
                height: 9,
                borderRadius: 5,
                background: i === 0 ? 'var(--accent)' : 'var(--line)',
                width: i === 0 ? '100%' : `${82 - i * 9}%`,
              }}
            />
          ))}
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {[0, 1, 2].map(i => (
              <div
                key={i}
                style={{
                  flex: 1,
                  borderRadius: 12,
                  border: '1px solid var(--line)',
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{ height: 7, width: '52%', borderRadius: 4, background: 'var(--line-strong)' }}
                />
                <div
                  style={{
                    height: 18,
                    width: '40%',
                    borderRadius: 4,
                    background: 'var(--ink)',
                    opacity: 0.82,
                  }}
                />
              </div>
            ))}
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: 12,
              border: '1px solid var(--line)',
              padding: 14,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 8,
            }}
          >
            {[42, 66, 34, 78, 52, 88, 60].map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  borderRadius: 5,
                  background: i === 5 ? 'var(--accent)' : 'var(--accent-soft)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LandingPage() {
  return (
    <>
      {/* ===================== 데스크탑 (≥768px) ===================== */}
      <div className="hidden md:flex flex-col" style={{ height: '100vh', background: 'var(--bg)' }}>
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 40px',
          }}
        >
          <Brand />
          <nav style={{ display: 'flex', gap: 30, fontSize: 14.5, color: 'var(--ink-soft)' }}>
            {NAV_ITEMS.map(label => (
              <span key={label} style={{ cursor: 'pointer' }}>
                {label}
              </span>
            ))}
          </nav>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" href="/login" style={{ height: 42, padding: '0 16px', fontSize: 14.5 }}>
              로그인
            </Button>
            <Button variant="primary" href="/signup" style={{ height: 42, padding: '0 18px', fontSize: 14.5 }}>
              시작하기
            </Button>
          </div>
        </header>

        <div
          className="stagger"
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '12px 40px 0',
            overflow: 'hidden',
          }}
        >
          <span
            className="rise"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 13px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              marginBottom: 22,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />
            <Eyebrow style={{ letterSpacing: '0.08em' }}>이제 막 시작한 사이드 프로젝트</Eyebrow>
          </span>

          <h1
            className="rise"
            style={{
              margin: 0,
              fontSize: 52,
              lineHeight: 1.08,
              letterSpacing: '-0.035em',
              fontWeight: 600,
              color: 'var(--ink)',
              maxWidth: 720,
            }}
          >
            아이디어를 제품으로,
            <br />
            가입은 <span style={{ color: 'var(--accent-text)' }}>30초</span> 만에.
          </h1>

          <p
            className="rise"
            style={{
              margin: '20px 0 0',
              fontSize: 17.5,
              lineHeight: 1.6,
              color: 'var(--ink-soft)',
              maxWidth: 480,
            }}
          >
            이메일 한 줄이면 충분합니다. 구글·카카오·네이버 계정으로도 바로 시작하세요.
          </p>

          <div className="rise" style={{ display: 'flex', gap: 12, marginTop: 28 }}>
            <Button variant="primary" href="/signup">
              무료로 시작하기
            </Button>
            <Button variant="secondary" href="/login">
              로그인
            </Button>
          </div>

          <div className="rise" style={{ marginTop: 40, width: '100%' }}>
            <ProductMock />
          </div>
        </div>
      </div>

      {/* ===================== 모바일 (<768px) ===================== */}
      <div className="flex md:hidden flex-col" style={{ height: '100vh', background: 'var(--bg)' }}>
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
          }}
        >
          <Brand size={24} />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" href="/login" style={{ height: 38, padding: '0 15px', fontSize: 14 }}>
              로그인
            </Button>
            <Button variant="primary" href="/signup" style={{ height: 38, padding: '0 15px', fontSize: 14 }}>
              시작하기
            </Button>
          </div>
        </header>

        <div
          className="stagger"
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '20px 24px 28px',
          }}
        >
          <span
            className="rise"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 13px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              marginBottom: 20,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />
            <Eyebrow style={{ letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>새 사이드 프로젝트</Eyebrow>
          </span>

          <h1
            className="rise"
            style={{
              margin: 0,
              fontSize: 34,
              lineHeight: 1.14,
              letterSpacing: '-0.03em',
              fontWeight: 600,
              color: 'var(--ink)',
            }}
          >
            아이디어를 제품으로,
            <br />
            가입은 <span style={{ color: 'var(--accent-text)' }}>30초</span> 만에.
          </h1>

          <p
            className="rise"
            style={{ margin: '16px 0 0', fontSize: 15.5, lineHeight: 1.6, color: 'var(--ink-soft)' }}
          >
            이메일 한 줄이면 충분합니다.
            <br />
            구글·카카오·네이버로도 바로 시작하세요.
          </p>

          <div
            className="rise"
            style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24, width: '100%' }}
          >
            <Button variant="primary" full href="/signup">
              무료로 시작하기
            </Button>
            <Button variant="secondary" full href="/login">
              로그인
            </Button>
          </div>

          <div className="rise" style={{ marginTop: 30, width: '100%' }}>
            <ProductMock compact />
          </div>
        </div>
      </div>
    </>
  )
}
