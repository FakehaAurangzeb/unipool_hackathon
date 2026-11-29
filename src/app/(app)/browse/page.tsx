import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { RideCard } from '@/components/rides/ride-card'
import { RideFilters } from '@/components/rides/filters'
import { isUpcoming } from '@/lib/format'
import type { Ride } from '@/lib/types'

export const instant = false

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; date?: string }>
}) {
  await connection()

  const sp = await searchParams
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: { user } } = await supabase.auth.getUser()
  console.log('[browse] user:', user?.id ?? 'ANON')
  console.log('[browse] today:', today, 'filters:', sp)

  let q = supabase
    .from('rides')
    .select('*, profiles(full_name)')
    .eq('status', 'active')
    .gte('departure_date', today)
    .gt('available_seats', 0)
    .order('departure_date', { ascending: true })
    .order('departure_time', { ascending: true })

  if (sp.from) q = q.ilike('from_location', `%${sp.from}%`)
  if (sp.to) q = q.ilike('to_location', `%${sp.to}%`)
  if (sp.date) q = q.eq('departure_date', sp.date)

  const { data: rides, error } = await q
  console.log('[browse] query error:', error)
  console.log('[browse] rows returned:', rides?.length ?? 0)
  if (rides?.[0]) console.log('[browse] first row:', JSON.stringify(rides[0], null, 2))

  const visible = ((rides ?? []) as Ride[]).filter(r => {
    const up = isUpcoming(r.departure_date, r.departure_time)
    console.log(
      '[browse] ride', r.id,
      'date:', r.departure_date,
      'time:', r.departure_time,
      'isUpcoming:', up,
      'now:', new Date().toISOString()
    )
    return up
  })

  console.log('[browse] visible after isUpcoming:', visible.length)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-1">Find a ride</h1>
      <p className="text-sm text-gray-500 mb-6">Browse upcoming rides to campus</p>
      <RideFilters />
      <div className="mt-6 space-y-3">
        {visible.length === 0 ? (
          <div className="bg-white border rounded-xl p-10 text-center text-gray-500">
            No rides found. Try adjusting your filters.
          </div>
        ) : (
          visible.map(r => <RideCard key={r.id} ride={r} />)
        )}
      </div>
    </div>
  )
}
