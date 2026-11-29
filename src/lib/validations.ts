import { z } from 'zod'

export const rideSchema = z.object({
  from_location: z.string().trim().min(1, 'Starting location is required'),
  to_location: z.string().trim().min(1, 'Destination is required'),
  departure_date: z.string().min(1, 'Date is required'),
  departure_time: z.string().min(1, 'Time is required'),
  total_seats: z.coerce.number().int().min(1, 'At least 1 seat required'),
  price_per_seat: z.preprocess(
    v => (v === '' || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0, 'Cost cannot be negative').optional()
  ),
  notes: z.string().optional(),
})
.refine(d => d.from_location.toLowerCase() !== d.to_location.toLowerCase(), {
  message: 'Starting location and destination must be different',
  path: ['to_location'],
})
.refine(d => {
  const dt = new Date(`${d.departure_date}T${d.departure_time}:00`)
  return !isNaN(dt.getTime()) && dt.getTime() > Date.now()
}, { message: 'Departure must be in the future', path: ['departure_date'] })

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})
