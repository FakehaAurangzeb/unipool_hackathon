'use client'
import { useActionState } from 'react'
import { updateProfile } from '@/actions/rides'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Profile } from '@/lib/types'

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, action, pending] = useActionState<any, FormData>(updateProfile as any, null)
  return (
    <form action={action} className="space-y-4">
      {state?.error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</div>}
      {state?.success && <div className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">Profile updated.</div>}
      <div className="space-y-1.5">
        <Label>Email (read-only)</Label>
        <Input value={profile?.email || ''} disabled />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" defaultValue={profile?.full_name || ''} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="phone_number">Phone (optional)</Label>
        <Input id="phone_number" name="phone_number" defaultValue={profile?.phone_number || ''} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="university_name">University (optional)</Label>
        <Input id="university_name" name="university_name" defaultValue={profile?.university_name || ''} />
      </div>
      <Button type="submit" disabled={pending} className="w-full bg-emerald-600 hover:bg-emerald-700">
        {pending ? 'Saving...' : 'Save changes'}
      </Button>
    </form>
  )
}
