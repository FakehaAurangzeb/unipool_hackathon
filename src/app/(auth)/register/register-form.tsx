'use client'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { register } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function RegisterForm() {
  const router = useRouter()
  const [state, action, pending] = useActionState<any, FormData>(register as any, null)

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
      <div className="space-y-1.5">
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">University email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" minLength={6} required />
      </div>
      <Button type="submit" disabled={pending} className="w-full bg-emerald-600 hover:bg-emerald-700">
        {pending ? 'Creating...' : 'Create account'}
      </Button>
      <p className="text-sm text-center text-gray-500">
        Already have an account? <Link href="/login" className="text-emerald-600 hover:underline">Log in</Link>
      </p>
    </form>
  )
}
