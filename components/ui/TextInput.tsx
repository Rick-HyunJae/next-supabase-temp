'use client'

import { useState } from 'react'
import { Eye, EyeOff, CheckMark, AlertCircle } from '@/components/icons'

interface TextInputProps {
  id: string
  label?: string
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

  return (
    <div>
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <div className={`field-control${state === 'error' ? ' is-error' : ''}`}>
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className="field-input"
        />
        {state === 'valid' && !isPassword && (
          <span style={{ color: 'var(--ok)', display: 'inline-flex' }}><CheckMark /></span>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
            className="field-icon-btn"
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {hint && (
        <div className={`field-hint${state === 'error' ? ' is-error' : ''}`}>
          {state === 'error' && <AlertCircle />}
          <span>{hint}</span>
        </div>
      )}
    </div>
  )
}
