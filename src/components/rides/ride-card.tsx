import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Calendar, Clock, Users } from 'lucide-react'
import { formatDate, formatTime } from '@/lib/format'
import type { Ride } from '@/lib/types'

export function RideCard({ ride }: { ride: Ride }) {
  return (
    <Card className="p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-base font-medium">
            <span className="truncate">{ride.from_location}</span>
            <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />
            <span className="truncate">{ride.to_location}</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Driver: {ride.profiles?.full_name || 'Unknown'}
          </p>
          <div className="flex flex-wrap gap-3 mt-3 text-sm text-gray-600">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-4 w-4" /> {formatDate(ride.departure_date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" /> {formatTime(ride.departure_time)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-4 w-4" /> {ride.available_seats} seat{ride.available_seats !== 1 ? 's' : ''}
            </span>
          </div>
          {ride.notes && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{ride.notes}</p>}
        </div>
        <div className="flex flex-col items-end gap-3 shrink-0">
          <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
            {ride.price_per_seat ? `$${Number(ride.price_per_seat).toFixed(2)}` : 'Free'}
          </Badge>
          <Link
            href={`/rides/${ride.id}`}
            className="text-sm text-emerald-600 hover:underline font-medium"
          >
            View details →
          </Link>
        </div>
      </div>
    </Card>
  )
}
