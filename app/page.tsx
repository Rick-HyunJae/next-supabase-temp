// app/page.tsx
import { createClient } from '@/lib/supabase/server'
import { LandingPage } from '@/components/landing/LandingPage'
import { DashboardPage } from '@/components/dashboard/DashboardPage'

export default async function Home() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return <LandingPage />
  return <DashboardPage user={user} />
}
