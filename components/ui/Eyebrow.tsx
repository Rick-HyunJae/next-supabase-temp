// components/ui/Eyebrow.tsx
interface EyebrowProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function Eyebrow({ children, className = '', style }: EyebrowProps) {
  return (
    <span
      className={className}
      style={{
        fontFamily: 'var(--mono)',
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: 'var(--muted)',
        ...style,
      }}
    >
      {children}
    </span>
  )
}
