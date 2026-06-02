// components/ui/Eyebrow.tsx
interface EyebrowProps {
  children: React.ReactNode
  className?: string
}

export function Eyebrow({ children, className = '' }: EyebrowProps) {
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
      }}
    >
      {children}
    </span>
  )
}
