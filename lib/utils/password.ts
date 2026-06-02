export function getPasswordStrength(pwd: string): 0 | 1 | 2 | 3 | 4 {
  if (!pwd) return 0
  let score = 1
  if (pwd.length >= 8) score++
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++
  return Math.min(4, score) as 1 | 2 | 3 | 4
}

export const STRENGTH_LABEL = ['', '약함', '보통', '강함', '매우 강함'] as const

export const STRENGTH_COLOR = [
  '',
  'var(--danger)',
  '#F59E0B',
  'var(--ok)',
  'var(--ok)',
] as const
