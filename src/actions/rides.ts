'use server'
import { createClient } from '@/lib/supabase/server'
import { rideSchema } from '@/lib/validations'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createRide(_prev: any, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const parsed = rideSchema.safeParse({
    from_location: formData.get('from_location'),
    to_location: formData.get('to_location'),
    departure_date: formData.get('departure_date'),
    departure_time: formData.get('departure_time'),
    total_seats: formData.get('total_seats'),
    price_per_seat: formData.get('price_per_seat'),
    notes: formData.get('notes'),
  })
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase.from('rides').insert({
    driver_id: user.id,
    from_location: parsed.data.from_location,
    to_location: parsed.data.to_location,
    departure_date: parsed.data.departure_date,
    departure_time: parsed.data.departure_time,
    total_seats: parsed.data.total_seats,
    available_seats: parsed.data.total_seats,
    price_per_seat: parsed.data.price_per_seat ?? null,
    notes: parsed.data.notes || null,
    status: 'active',
  })
  if (error) return { error: error.message }

  revalidatePath('/browse')
  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function cancelRide(rideId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('rides')
    .update({ status: 'cancelled' })
    .eq('id', rideId)
    .eq('driver_id', user.id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  revalidatePath('/browse')
  return { success: true }
}

export async function updateProfile(_prev: any, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: String(formData.get('full_name') || '').trim(),
      phone_number: (String(formData.get('phone_number') || '').trim() || null),
      university_name: (String(formData.get('university_name') || '').trim() || null),
    })
    .eq('id', user.id)
  if (error) return { error: error.message }

  revalidatePath('/profile')
  return { success: true }
}