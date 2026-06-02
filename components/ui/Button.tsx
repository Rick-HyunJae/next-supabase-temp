'use client'

import Link from 'next/link'
import { Spinner } from '@/components/icons'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost'
  full?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  href?: string
  onClick?: () => void
  children: React.ReactNode
  className?: string
}

export function Button({
  variant = 'primary',
  full = false,
  loading = false,
  disabled = false,
  type = 'button',
  href,
  onClick,
  children,
  className = '',
}: ButtonProps) {
  const base = [
    'inline-flex items-center justify-center gap-2',
    'h-11 px-5 rounded-xl font-medium text-sm',
    'transition-opacity duration-150',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    full ? 'w-full' : '',
    className,
  ].join(' ')

  const style: React.CSSProperties =
    variant === 'primary'
      ? {
          background: 'var(--accent)',
          color: 'var(--accent-ink)',
          boxShadow: '0 1px 4px var(--accent-shadow)',
        }
      : variant === 'secondary'
      ? {
          background: 'var(--surface)',
          color: 'var(--ink)',
          border: '1.5px solid var(--line-strong)',
        }
      : {
          background: 'transparent',
          color: 'var(--ink-soft)',
        }

  const content = (
    <>
      {loading && <Spinner size={15} />}
      {children}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={base} style={style}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={base}
      style={style}
    >
      {content}
    </button>
  )
}
