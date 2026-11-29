import { RegisterForm } from './register-form'
import { Nav } from '@/components/layout/nav'

export default function RegisterPage() {
  const domain = process.env.NEXT_PUBLIC_UNIVERSITY_EMAIL_DOMAIN
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-sm mx-auto px-4 py-16">
        <h1 className="text-2xl font-semibold mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 mb-6">
          {domain ? `Use your @${domain} email` : 'Join the campus carpool'}
        </p>
        <RegisterForm />
      </div>
    </div>
  )
}
