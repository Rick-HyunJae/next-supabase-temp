// components/ui/Brand.tsx
import Link from 'next/link'

interface BrandProps {
  variant?: 'dark' | 'light'
  href?: string
  size?: number
}

export function Brand({ variant = 'dark', href = '/', size = 26 }: BrandProps) {
  const wordColor = variant === 'light' ? '#FFFFFF' : 'var(--ink)'
  return (
    <Link href={href} className="inline-flex items-center" style={{ gap: 10 }}>
      <span
        style={{
          width: size,
          height: size,
          borderRadius: 'calc(var(--radius) * 0.5)',
          background: 'var(--accent)',
          display: 'grid',
          placeItems: 'center',
          flex: '0 0 auto',
          boxShadow: '0 2px 6px var(--accent-shadow)',
        }}
      >
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 19 L12 4 L19 19 L12 14 Z" fill="#fff" />
        </svg>
      </span>
      <span style={{ fontSize: size * 0.74, fontWeight: 600, letterSpacing: '-0.02em', color: wordColor }}>
        Side
      </span>
    </Link>
  )
}
