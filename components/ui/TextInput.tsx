'use client'

import { useState } from 'react'
import { Eye, EyeOff, CheckMark, AlertCircle } from '@/components/icons'

interface TextInputProps {
  id: string
  label: string
  type?: 'text' | 'email' | 'password'
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  state?: 'idle' | 'valid' | 'error'
  hint?: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  disabled?: boolean
}

export function TextInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  state = 'idle',
  hint,
  placeholder,
  autoComplete,
  required,
  disabled,
}: TextInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type
  const hasRightIcon = isPassword || state === 'valid' || state === 'error'

  const borderColor =
    state === 'error' ? 'var(--danger)' :
    state === 'valid' ? 'var(--ok)' :
    'var(--line-strong)'

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium" style={{ color: 'var(--ink-soft)' }}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className="h-11 w-full rounded-xl px-3.5 text-sm focus:outline-none disabled:opacity-50"
          style={{
            border: `1.5px solid ${borderColor}`,
            background: 'var(--surface)',
            color: 'var(--ink)',
            paddingRight: hasRightIcon ? '2.75rem' : '0.875rem',
          }}
        />
        {hasRightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isPassword ? (
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center' }}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            ) : state === 'valid' ? (
              <CheckMark />
            ) : (
              <AlertCircle />
            )}
          </div>
        )}
      </div>
      {hint && (
        <p className="text-xs" style={{ color: state === 'error' ? 'var(--danger)' : 'var(--muted)' }}>
          {hint}
        </p>
      )}
    </div>
  )
}
