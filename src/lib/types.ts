export type Profile = {
  id: string
  full_name: string
  email: string
  phone_number: string | null
  university_name: string | null
  created_at: string
}

export type Ride = {
  id: string
  driver_id: string
  from_location: string
  to_location: string
  departure_date: string
  departure_time: string
  total_seats: number
  available_seats: number
  price_per_seat: number | null
  notes: string | null
  status: 'active' | 'cancelled' | 'completed'
  created_at: string
  profiles?: Pick<Profile, 'full_name'>
}

export type RideRequest = {
  id: string
  ride_id: string
  passenger_id: string
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled'
  created_at: string
  profiles?: Pick<Profile, 'full_name'>
  rides?: Ride & { profiles?: Pick<Profile, 'full_name'> }
}
