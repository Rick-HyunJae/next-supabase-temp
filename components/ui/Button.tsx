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
  style?: React.CSSProperties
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
  style,
}: ButtonProps) {
  const classes = [
    'btn',
    `btn--${variant}`,
    full ? 'btn--full' : '',
    loading ? 'is-loading' : '',
    className,
  ].filter(Boolean).join(' ')

  const content = (
    <>
      <span className="btn__label">{children}</span>
      {loading && <span className="btn__spinner"><Spinner size={20} /></span>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={classes} style={style}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classes}
      style={style}
    >
      {content}
    </button>
  )
}
