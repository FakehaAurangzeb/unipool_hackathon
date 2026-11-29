'use client'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { login } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()
  const [state, action, pending] = useActionState<any, FormData>(login as any, null)

  useEffect(() => {
    if (state?.success) {
      router.push(state.redirectTo || '/dashboard')
      router.refresh()
    }
  }, [state, router])

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</div>
      )}
      <input type="hidden" name="redirect" value={redirectTo || '/dashboard'} />
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      <Button type="submit" disabled={pending} className="w-full bg-emerald-600 hover:bg-emerald-700">
        {pending ? 'Logging in...' : 'Log in'}
      </Button>
      <p className="text-sm text-center text-gray-500">
        No account? <Link href="/register" className="text-emerald-600 hover:underline">Sign up</Link>
      </p>
    </form>
  )
}
