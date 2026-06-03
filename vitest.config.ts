import { defineConfig, configDefaults } from 'vitest/config'

export default defineConfig({
  test: {
    // Playwright e2e 스펙은 vitest에서 제외 (pnpm test:e2e가 담당)
    // .worktrees/ 는 격리 워크트리(레포 복사본) — 중첩 스펙 재수집 방지
    exclude: [...configDefaults.exclude, 'e2e/**', '.worktrees/**'],
  },
})
