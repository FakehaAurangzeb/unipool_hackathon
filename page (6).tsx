import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ActionButton } from '@/components/requests/action-button'
import { cancelRide } from '@/actions/rides'
import { acceptRequest, rejectRequest, cancelRequest } from '@/actions/requests'
import { formatDate, formatTime } from '@/lib/format'
import type { Ride } from '@/lib/types'

export const instant = false

export default async function DashboardPage() {
  await connection()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: myRides }, { data: myRequests }, { data: incoming }] = await Promise.all([
    supabase.from('rides').select('*').eq('driver_id', user.id)
      .order('departure_date', { ascending: true }),
    supabase.from('ride_requests')
      .select('*, rides(*, profiles(full_name))')
      .eq('passenger_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('ride_requests')
      .select('*, profiles(full_name), rides!inner(driver_id, from_location, to_location, departure_date, departure_time)')
      .order('created_at', { ascending: false }),
  ])

  const myRideIds = new Set((myRides ?? []).map((r: Ride) => r.id))
  const incomingMine = (incoming ?? []).filter((r: any) => myRideIds.has(r.ride_id))

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Link href="/rides/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700">+ Offer a ride</Button>
        </Link>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-3">My offered rides</h2>
        {!myRides?.length ? (
          <Card className="p-8 text-center text-gray-500">
            You haven&apos;t offered any rides yet.
          </Card>
        ) : (
          <div className="space-y-3">
            {myRides.map((r: Ride) => (
              <Card key={r.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{r.from_location} → {r.to_location}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatDate(r.departure_date)} · {formatTime(r.departure_time)} ·{' '}
                      {r.available_seats}/{r.total_seats} seats left
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={
                      r.status === 'active' ? 'bg-emerald-50 text-emerald-700' :
                      r.status === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-gray-100'
                    }>{r.status}</Badge>
                    {r.status === 'active' && (
                      <ActionButton
                        action={cancelRide}
                        args={[r.id]}
                        label="Cancel ride"
                        variant="outline"
                        confirm="Cancel this ride? Existing accepted requests won't be auto-restored."
                      />
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">My booking requests</h2>
        {!myRequests?.length ? (
          <Card className="p-8 text-center text-gray-500">
            You haven&apos;t requested any seats yet. <Link href="/browse" className="text-emerald-600 hover:underline">Browse rides</Link>.
          </Card>
        ) : (
          <div className="space-y-3">
            {myRequests.map((req: any) => (
              <Card key={req.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {req.rides?.from_location} → {req.rides?.to_location}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {req.rides ? `${formatDate(req.rides.departure_date)} · ${formatTime(req.rides.departure_time)}` : ''}
                      {' · '}Driver: {req.rides?.profiles?.full_name || 'Unknown'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={
                      req.status === 'pending' ? 'bg-yellow-50 text-yellow-800' :
                      req.status === 'accepted' ? 'bg-emerald-50 text-emerald-700' :
                      req.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-gray-100'
                    }>{req.status}</Badge>
                    {(req.status === 'pending' || req.status === 'accepted') && (
                      <ActionButton
                        action={cancelRequest}
                        args={[req.id]}
                        label="Cancel"
                        variant="outline"
                        confirm="Cancel this request?"
                      />
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Incoming requests</h2>
        {!incomingMine.length ? (
          <Card className="p-8 text-center text-gray-500">
            No incoming requests yet.
          </Card>
        ) : (
          <div className="space-y-3">
            {incomingMine.map((req: any) => (
              <Card key={req.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{req.profiles?.full_name || 'Student'}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {req.rides?.from_location} → {req.rides?.to_location}
                      {' · '}
                      {req.rides ? `${formatDate(req.rides.departure_date)} · ${formatTime(req.rides.departure_time)}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={
                      req.status === 'pending' ? 'bg-yellow-50 text-yellow-800' :
                      req.status === 'accepted' ? 'bg-emerald-50 text-emerald-700' :
                      req.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-gray-100'
                    }>{req.status}</Badge>
                    {req.status === 'pending' && (
                      <>
                        <ActionButton
                          action={acceptRequest}
                          args={[req.id]}
                          label="Accept"
                          className="bg-emerald-600 hover:bg-emerald-700"
                        />
                        <ActionButton
                          action={rejectRequest}
                          args={[req.id]}
                          label="Reject"
                          variant="outline"
                        />
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
