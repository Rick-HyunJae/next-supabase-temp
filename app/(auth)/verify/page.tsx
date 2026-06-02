import { Suspense } from 'react'
import { VerifyForm } from '@/components/auth/VerifyForm'

export default function VerifyPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Suspense>
        <VerifyForm />
      </Suspense>
    </main>
  )
}
