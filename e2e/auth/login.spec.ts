import { test, expect, type Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const TEST_EMAIL = 'test-login-playwright@example.com'
const TEST_PASSWORD = 'TestPassword123!'

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
}

async function createTestUser() {
  const admin = getAdminClient()
  const { data: list } = await admin.auth.admin.listUsers()
  const existing = list?.users.find((u) => u.email === TEST_EMAIL)

  if (existing) return

  await admin.auth.admin.createUser({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    email_confirm: true,
  })
}

async function deleteTestUser() {
  const admin = getAdminClient()
  const { data: list } = await admin.auth.admin.listUsers()
  const user = list?.users.find((u) => u.email === TEST_EMAIL)
  if (user) {
    await admin.auth.admin.deleteUser(user.id)
  }
}

async function fillLoginForm(page: Page, email: string, password: string) {
  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호').fill(password)
  await page.getByRole('button', { name: '로그인' }).click()
}

test.describe('로그인 (이메일/비밀번호)', () => {
  test.beforeAll(async () => {
    await createTestUser()
  })

  test.afterAll(async () => {
    await deleteTestUser()
  })

  test('정상 로그인 후 / 로 리다이렉트된다', async ({ page }) => {
    await page.goto('/login')
    await fillLoginForm(page, TEST_EMAIL, TEST_PASSWORD)

    await page.waitForURL('/', { timeout: 10_000 })
    expect(new URL(page.url()).pathname).toBe('/')
  })

  test('잘못된 비밀번호 입력 시 에러 메시지를 표시한다', async ({ page }) => {
    await page.goto('/login')
    await fillLoginForm(page, TEST_EMAIL, 'WrongPassword!')

    await expect(page.locator('p.rounded-md.bg-red-50')).toBeVisible({ timeout: 8_000 })
    expect(new URL(page.url()).pathname).toBe('/login')
  })

  test('존재하지 않는 이메일 입력 시 에러 메시지를 표시한다', async ({ page }) => {
    await page.goto('/login')
    await fillLoginForm(page, 'notexist@example.com', TEST_PASSWORD)

    await expect(page.locator('p.rounded-md.bg-red-50')).toBeVisible({ timeout: 8_000 })
    expect(new URL(page.url()).pathname).toBe('/login')
  })
})
