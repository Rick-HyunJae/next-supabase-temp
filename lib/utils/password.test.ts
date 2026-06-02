import { describe, it, expect } from 'vitest'
import { getPasswordStrength, STRENGTH_LABEL } from './password'

describe('getPasswordStrength', () => {
  it('빈 문자열은 0 반환', () => {
    expect(getPasswordStrength('')).toBe(0)
  })

  it('6자 미만 짧은 비밀번호는 1 반환', () => {
    expect(getPasswordStrength('abc')).toBe(1)
  })

  it('8자 이상 단순 소문자는 2 반환', () => {
    expect(getPasswordStrength('abcdefgh')).toBe(2)
  })

  it('8자 + 대소문자 혼합은 3 반환', () => {
    expect(getPasswordStrength('Abcdefgh')).toBe(3)
  })

  it('8자 + 대소문자 + 숫자 + 특수문자는 4 반환', () => {
    expect(getPasswordStrength('Abcdef1!')).toBe(4)
  })

  it('STRENGTH_LABEL 인덱스가 0~4 범위', () => {
    expect(STRENGTH_LABEL[0]).toBe('')
    expect(STRENGTH_LABEL[4]).toBe('매우 강함')
  })
})
