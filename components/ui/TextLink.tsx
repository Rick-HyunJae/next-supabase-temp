// components/ui/TextLink.tsx
'use client'

import Link from 'next/link'

interface TextLinkProps {
  href?: string
  onClick?: () => void
  children: React.ReactNode
  className?: string
  disabled?: boolean
}

export function TextLink({ href, onClick, children, className = '', disabled }: TextLinkProps) {
  const style: React.CSSProperties = {
    color: 'var(--accent-text)',
    textDecoration: 'underline',
    textUnderlineOffset: 3,
    fontSize: 14,
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    background: 'none',
    border: 'none',
    padding: 0,
    font: 'inherit',
  }

  if (href) {
    return <Link href={href} className={className} style={style}>{children}</Link>
  }

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      className={className}
      style={style}
    >
      {children}
    </button>
  )
}
