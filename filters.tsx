'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

export function RideFilters() {
  const router = useRouter()
  const sp = useSearchParams()
  const [from, setFrom] = useState(sp.get('from') || '')
  const [to, setTo] = useState(sp.get('to') || '')
  const [date, setDate] = useState(sp.get('date') || '')

  function apply(e: React.FormEvent) {
    e.preventDefault()
    const q = new URLSearchParams()
    if (from) q.set('from', from)
    if (to) q.set('to', to)
    if (date) q.set('date', date)
    router.push('/browse?' + q.toString())
  }

  function reset() {
    setFrom(''); setTo(''); setDate('')
    router.push('/browse')
  }

  return (
    <form onSubmit={apply} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white border rounded-xl p-4">
      <Input placeholder="From" value={from} onChange={e => setFrom(e.target.value)} />
      <Input placeholder="To" value={to} onChange={e => setTo(e.target.value)} />
      <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700">Filter</Button>
        <Button type="button" variant="outline" onClick={reset}>Reset</Button>
      </div>
    </form>
  )
}
