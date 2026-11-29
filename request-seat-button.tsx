'use client'
import { useTransition } from 'react'
import { requestSeat } from '@/actions/requests'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function RequestSeatButton({ rideId }: { rideId: string }) {
  const [pending, start] = useTransition()
  function onClick() {
    start(async () => {
      const res = await requestSeat(rideId)
      if (res?.error) toast.error(res.error)
      else toast.success('Seat request sent!')
    })
  }
  return (
    <Button onClick={onClick} disabled={pending} className="w-full bg-emerald-600 hover:bg-emerald-700">
      {pending ? 'Sending request...' : 'Request a seat'}
    </Button>
  )
}
