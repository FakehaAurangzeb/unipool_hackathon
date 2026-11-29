import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RequestSeatButton } from './request-seat-button'
import { formatDate, formatTime, isUpcoming } from '@/lib/format'
import type { Ride } from '@/lib/types'

export const instant = false

export default async function RideDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection()

  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: ride } = await supabase
    .from('rides')
    .select('*, profiles(full_name)')
    .eq('id', id)
    .single<Ride>()

  if (!ride) notFound()

  const isOwner = user?.id === ride.driver_id
  const canRequest =
    !!user && !isOwner &&
    ride.status === 'active' &&
    ride.available_seats > 0 &&
    isUpcoming(ride.departure_date, ride.departure_time)

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Card className="p-6 space-y-5">
        <div>
          <h1 className="text-2xl font-semibold">
            {ride.from_location} → {ride.to_location}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Driver: {ride.profiles?.full_name || 'Unknown'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Date</p>
            <p className="font-medium">{formatDate(ride.departure_date)}</p>
          </div>
          <div>
            <p className="text-gray-500">Time</p>
            <p className="font-medium">{formatTime(ride.departure_time)}</p>
          </div>
          <div>
            <p className="text-gray-500">Seats</p>
            <p className="font-medium">{ride.available_seats} of {ride.total_seats} available</p>
          </div>
          <div>
            <p className="text-gray-500">Contribution</p>
            <p className="font-medium">
              {ride.price_per_seat ? `$${Number(ride.price_per_seat).toFixed(2)}` : 'Free'}
            </p>
          </div>
        </div>
        {ride.notes && (
          <div>
            <p className="text-sm text-gray-500 mb-1">Notes</p>
            <p className="text-sm whitespace-pre-line">{ride.notes}</p>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
            {ride.status}
          </Badge>
        </div>
        {!user && (
          <p className="text-sm text-gray-500">
            <a href="/login" className="text-emerald-600 hover:underline">Log in</a> to request a seat.
          </p>
        )}
        {isOwner && (
          <p className="text-sm text-gray-500">This is your ride. Manage requests from your dashboard.</p>
        )}
        {canRequest && <RequestSeatButton rideId={ride.id} />}
        {user && !isOwner && !canRequest && (
          <p className="text-sm text-gray-500">This ride is not accepting requests.</p>
        )}
      </Card>
    </div>
  )
}
