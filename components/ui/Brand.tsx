// components/ui/Brand.tsx
import Link from 'next/link'

interface BrandProps {
  variant?: 'dark' | 'light'
  href?: string
}

export function Brand({ variant = 'dark', href = '/' }: BrandProps) {
  const color = variant === 'light' ? '#FFFFFF' : 'var(--ink)'
  return (
    <Link href={href} className="inline-flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 2L20 19H2L11 2Z" fill={color} />
      </svg>
      <span style={{ color, fontWeight: 600, fontSize: 17, letterSpacing: '-0.01em' }}>
        Side
      </span>
    </Link>
  )
}
