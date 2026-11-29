'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function requestSeat(rideId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('request_seat', { p_ride_id: rideId })
  if (error) return { error: error.message }
  const row = data?.[0]
  if (!row?.success) return { error: row?.message ?? 'Could not request seat' }
  revalidatePath('/browse')
  revalidatePath('/dashboard')
  revalidatePath(`/rides/${rideId}`)
  return { success: true }
}

export async function acceptRequest(requestId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('accept_ride_request', { request_id: requestId })
  if (error) return { error: error.message }
  const row = data?.[0]
  if (!row?.success) return { error: row?.message ?? 'Could not accept' }
  revalidatePath('/dashboard')
  revalidatePath('/browse')
  return { success: true }
}

export async function rejectRequest(requestId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('reject_ride_request', { request_id: requestId })
  if (error) return { error: error.message }
  const row = data?.[0]
  if (!row?.success) return { error: row?.message ?? 'Could not reject' }
  revalidatePath('/dashboard')
  return { success: true }
}

export async function cancelRequest(requestId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('cancel_ride_request', { request_id: requestId })
  if (error) return { error: error.message }
  const row = data?.[0]
  if (!row?.success) return { error: row?.message ?? 'Could not cancel' }
  revalidatePath('/dashboard')
  revalidatePath('/browse')
  return { success: true }
}