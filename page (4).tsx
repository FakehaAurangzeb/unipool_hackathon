import { createRide } from '@/actions/rides'
import { RideForm } from '@/components/rides/ride-form'

export default function NewRidePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-1">Offer a ride</h1>
      <p className="text-sm text-gray-500 mb-6">Share your trip with other students</p>
      <div className="bg-white border rounded-xl p-6">
        <RideForm action={createRide} />
      </div>
    </div>
  )
}
