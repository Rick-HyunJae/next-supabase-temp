import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Side',
  description: '아이디어를 제품으로, 가입은 30초 만에.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
