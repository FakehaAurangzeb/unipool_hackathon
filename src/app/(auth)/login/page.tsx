import { LoginForm } from './login-form'
import { Nav } from '@/components/layout/nav'

export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>
}) {
  const sp = await searchParams
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-sm mx-auto px-4 py-16">
        <h1 className="text-2xl font-semibold mb-1">Welcome back</h1>
        <p className="text-sm text-gray-500 mb-6">Log in to continue</p>
        <LoginForm redirectTo={sp.redirect} />
      </div>
    </div>
  )
}
