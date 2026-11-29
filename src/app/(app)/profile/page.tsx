import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from './profile-form'

export const instant = false

export default async function ProfilePage() {
  await connection()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-1">Your profile</h1>
      <p className="text-sm text-gray-500 mb-6">Update your information</p>
      <div className="bg-white border rounded-xl p-6">
        <ProfileForm profile={profile} />
      </div>
    </div>
  )
}
