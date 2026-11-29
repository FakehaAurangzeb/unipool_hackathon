import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Nav } from '@/components/layout/nav'
import { Car, Search, ShieldCheck } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Share rides.<br />
            <span className="text-emerald-600">Save money. Meet students.</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto">
            UniPool connects students heading to campus with those who need a lift.
            Post a ride in seconds, or find one that fits your schedule.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/browse"><Button size="lg" className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700">Find a ride</Button></Link>
            <Link href="/rides/new"><Button size="lg" variant="outline" className="w-full sm:w-auto">Offer a ride</Button></Link>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 pb-24">
          <h2 className="text-center text-xl font-semibold mb-8">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: Search, title: 'Browse rides', desc: 'Filter by route and date to find a lift to campus.' },
              { icon: Car, title: 'Request a seat', desc: 'Send a request. Drivers accept or decline in one click.' },
              { icon: ShieldCheck, title: 'Ride with confidence', desc: 'Verified university students only.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-xl border p-6">
                <Icon className="h-6 w-6 text-emerald-600 mb-3" />
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-gray-600 mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t py-6 text-center text-sm text-gray-500">
        © 2026 UniPool
      </footer>
    </div>
  )
}
