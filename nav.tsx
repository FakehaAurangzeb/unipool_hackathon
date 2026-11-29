'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export function Nav() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => { sub.subscription.unsubscribe() }
  }, [supabase])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight">
          Uni<span className="text-emerald-600">Pool</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/browse" className="hover:text-emerald-600">Browse</Link>
          {!loading && (
            user ? (
              <>
                <Link href="/rides/new" className="hover:text-emerald-600">Offer</Link>
                <Link href="/dashboard" className="hover:text-emerald-600">Dashboard</Link>
                <Link href="/profile" className="hover:text-emerald-600">Profile</Link>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-500 hover:text-gray-900"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-emerald-600">Log in</Link>
                <Link href="/register">
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Sign up</Button>
                </Link>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  )
}
