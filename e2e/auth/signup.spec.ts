import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

// 모듈 로드 시점에 생성 → 동일 세션 내 테스트들이 같은 이메일 공유
const TEST_EMAIL = `test-signup-pw-${Date.now()}@gmail.com`
const PASSWORD = 'TestPassword123!'

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
}

test.describe('회원가입 (이메일/비밀번호)', () => {
  test.afterAll(async () => {
    const admin = getAdminClient()
    const { data: list } = await admin.auth.admin.listUsers()
    const user = list?.users.find((u) => u.email === TEST_EMAIL)
    if (user) await admin.auth.admin.deleteUser(user.id)
  })

  test('정상 가입 후 / 로 리다이렉트된다', async ({ page }) => {
    await page.goto('/signup')

    await page.getByLabel('이메일').fill(TEST_EMAIL)
    await page.getByLabel('비밀번호', { exact: true }).fill(PASSWORD)
    await page.getByLabel('비밀번호 확인').fill(PASSWORD)
    await page.getByRole('button', { name: '회원가입' }).click()

    await page.waitForURL('/', { timeout: 10_000 })
    expect(new URL(page.url()).pathname).toBe('/')
  })

  test('비밀번호 불일치 시 에러 메시지를 표시한다', async ({ page }) => {
    await page.goto('/signup')

    await page.getByLabel('이메일').fill('mismatch-test@gmail.com')
    await page.getByLabel('비밀번호', { exact: true }).fill(PASSWORD)
    await page.getByLabel('비밀번호 확인').fill('WrongPassword!')
    await page.getByRole('button', { name: '회원가입' }).click()

    await expect(
      page.getByText('비밀번호가 일치하지 않습니다.'),
    ).toBeVisible()
    expect(new URL(page.url()).pathname).toBe('/signup')
  })
})
