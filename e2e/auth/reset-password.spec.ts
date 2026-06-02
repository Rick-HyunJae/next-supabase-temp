import { test, expect } from '@playwright/test'

test.describe('비밀번호 재설정', () => {
  test('이메일 제출 후 성공 메시지를 표시한다', async ({ page }) => {
    await page.goto('/reset-password')

    await page.getByLabel('이메일').fill('user@example.com')
    await page.getByRole('button', { name: '재설정 이메일 보내기' }).click()

    await expect(
      page.getByText('재설정 이메일을 보냈습니다. 메일함을 확인하세요.'),
    ).toBeVisible({ timeout: 8_000 })
  })

  test('로그인 페이지로 돌아가기 링크가 존재한다', async ({ page }) => {
    await page.goto('/reset-password')

    const link = page.getByRole('link', { name: '로그인으로 돌아가기' })
    await expect(link).toBeVisible()
    await link.click()

    await page.waitForURL('/login')
    expect(new URL(page.url()).pathname).toBe('/login')
  })
})
