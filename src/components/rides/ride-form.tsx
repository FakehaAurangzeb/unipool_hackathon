'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

type State = { error?: string } | null

export function RideForm({
  action,
}: {
  action: (prev: State, fd: FormData) => Promise<State | void>
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(action as any, null)

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</div>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="from_location">From</Label>
          <Input id="from_location" name="from_location" placeholder="e.g. Downtown station" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="to_location">To</Label>
          <Input id="to_location" name="to_location" placeholder="e.g. Main campus" required />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="departure_date">Date</Label>
          <Input id="departure_date" name="departure_date" type="date" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="departure_time">Time</Label>
          <Input id="departure_time" name="departure_time" type="time" required />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="total_seats">Available seats</Label>
          <Input id="total_seats" name="total_seats" type="number" min="1" defaultValue="1" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="price_per_seat">Contribution per seat (optional)</Label>
          <Input id="price_per_seat" name="price_per_seat" type="number" min="0" step="0.01" placeholder="0.00" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea id="notes" name="notes" rows={3} placeholder="Meet-up point, luggage, etc." />
      </div>
      <Button type="submit" disabled={pending} className="w-full bg-emerald-600 hover:bg-emerald-700">
        {pending ? 'Publishing...' : 'Publish ride'}
      </Button>
    </form>
  )
}
