// components/ui/Divider.tsx
interface DividerProps {
  label?: string
}

export function Divider({ label = '또는' }: DividerProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px" style={{ background: 'var(--line)' }} />
      <span style={{ fontFamily: 'var(--mono)', fontSize: 12.5, letterSpacing: '0.04em', color: 'var(--muted)' }}>
        {label}
      </span>
      <div className="flex-1 h-px" style={{ background: 'var(--line)' }} />
    </div>
  )
}
