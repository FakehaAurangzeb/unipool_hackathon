'use server'
import { createClient } from '@/lib/supabase/server'
import { registerSchema } from '@/lib/validations'

const ALLOWED_DOMAIN = process.env.NEXT_PUBLIC_UNIVERSITY_EMAIL_DOMAIN || ''

export async function register(prev: any, formData: FormData) {
  try {
    const parsed = registerSchema.safeParse({
      full_name: formData.get('full_name'),
      email: formData.get('email'),
      password: formData.get('password'),
    })
    if (!parsed.success) return { error: parsed.error.issues[0].message }
    const { full_name, email, password } = parsed.data

    if (ALLOWED_DOMAIN && !email.toLowerCase().endsWith('@' + ALLOWED_DOMAIN.toLowerCase())) {
      return { error: `Please use your @${ALLOWED_DOMAIN} email address.` }
    }

    const supabase = await createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name } },
    })
    if (error) return { error: error.message }

    return { success: true, redirectTo: '/dashboard' }
  } catch (e: any) {
    return { error: e?.message || 'Registration failed' }
  }
}

export async function login(prev: any, formData: FormData) {
  try {
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')
    const redirectTo = String(formData.get('redirect') || '/dashboard')

    if (!email || !password) return { error: 'Email and password are required' }

    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }

    return {
      success: true,
      redirectTo: redirectTo.startsWith('/') ? redirectTo : '/dashboard',
    }
  } catch (e: any) {
    return { error: e?.message || 'Login failed' }
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
}
