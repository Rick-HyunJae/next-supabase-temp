import { Brand } from '@/components/ui/Brand'

interface AuthPanelProps {
  headline: string
  points: string[]
}

export function AuthPanel({ headline, points }: AuthPanelProps) {
  return (
    <div
      className="relative hidden md:flex flex-col justify-between overflow-hidden min-h-screen"
      style={{
        padding: '40px 38px',
        background: 'linear-gradient(155deg, var(--ink) 0%, var(--panel-deep) 100%)',
        color: '#fff',
      }}
    >
      {/* accent glow */}
      <div style={{ position: 'absolute', top: -120, right: -120, width: 320, height: 320, borderRadius: '50%', background: 'var(--accent)', opacity: 0.5, filter: 'blur(90px)' }} />
      {/* dot texture */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5, background: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.07) 1px, transparent 0) 0 0 / 22px 22px' }} />

      <div style={{ position: 'relative' }}>
        <Brand variant="light" />
      </div>

      <div style={{ position: 'relative' }}>
        <h2
          className="whitespace-pre-line"
          style={{ margin: 0, fontSize: 30, lineHeight: 1.22, letterSpacing: '-0.025em', fontWeight: 600 }}
        >
          {headline}
        </h2>
        <ul style={{ listStyle: 'none', margin: '26px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {points.map(point => (
            <li key={point} style={{ display: 'flex', alignItems: 'center', gap: 11, fontSize: 14.5, color: 'rgba(255,255,255,0.82)' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center', flex: '0 0 auto' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div style={{ position: 'relative', borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 18, fontSize: 13.5, color: 'rgba(255,255,255,0.6)', lineHeight: 1.55 }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.45)' }}>SINCE 2026</span><br />
        혼자서도, 함께라도. 사이드 프로젝트의 시작점.
      </div>
    </div>
  )
}
