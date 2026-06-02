'use client'

interface CheckboxProps {
  id?: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: React.ReactNode
  error?: boolean
}

export function Checkbox({ id, checked, onChange, children, error }: CheckboxProps) {
  const borderColor =
    checked ? 'var(--accent)' :
    error ? 'var(--danger)' :
    'var(--line-strong)'

  return (
    <label className="flex items-start gap-2.5 cursor-pointer" htmlFor={id}>
      <div className="relative mt-0.5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className="flex items-center justify-center rounded transition-all"
          style={{
            width: 19,
            height: 19,
            background: checked ? 'var(--accent)' : 'var(--surface)',
            border: `1.5px solid ${borderColor}`,
          }}
        >
          {checked && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', paddingTop: 1 }}>
        {children}
      </span>
    </label>
  )
}
