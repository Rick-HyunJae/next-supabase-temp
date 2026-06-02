import { Brand } from '@/components/ui/Brand'

interface AuthPanelProps {
  headline: string
  points: string[]
}

export function AuthPanel({ headline, points }: AuthPanelProps) {
  return (
    <div
      className="hidden md:flex flex-col justify-between p-10 min-h-screen"
      style={{
        background: 'linear-gradient(155deg, var(--ink) 0%, var(--panel-deep) 100%)',
      }}
    >
      <Brand variant="light" />

      <div className="flex flex-col gap-8">
        <h2
          className="text-3xl font-bold leading-tight whitespace-pre-line"
          style={{ color: '#FFFFFF' }}
        >
          {headline}
        </h2>

        <ul className="flex flex-col gap-4">
          {points.map((point, i) => (
            <li key={i} className="flex items-start gap-3">
              <div
                className="mt-0.5 shrink-0 h-5 w-5 rounded-full flex items-center justify-center"
                style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent)' }}
              >
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4L3.5 6.5L9 1" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-sm leading-snug" style={{ color: 'rgba(255,255,255,0.75)' }}>
                {point}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
        © 2026 Side. All rights reserved.
      </p>
    </div>
  )
}
