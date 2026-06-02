/**
 * OAuth 콜백 후 앱으로 돌아올 redirect URL을 동적으로 생성한다.
 * - 로컬: NEXT_PUBLIC_SITE_URL (http://localhost:3000)
 * - Vercel Preview: VERCEL_URL (자동 주입, https 포함)
 * - Production: NEXT_PUBLIC_SITE_URL
 */
export function getURL(path: string = '') {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'http://localhost:3000'

  const normalizedBase = base.replace(/\/$/, '')
  const normalizedPath = path.replace(/^\//, '')

  return normalizedPath ? `${normalizedBase}/${normalizedPath}` : normalizedBase
}
