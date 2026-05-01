'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'

const registerSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required').max(50),
    lastName: z.string().min(1, 'Last name is required').max(50),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    role: z.enum(['ATHLETE', 'COACH'], {
      required_error: 'Please select a role',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

function getRoleDashboard(role: string): string {
  if (role === 'ATHLETE') return '/athlete/dashboard'
  return '/coach/dashboard'
}

export default function RegisterPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'ATHLETE' },
  })

  const selectedRole = watch('role')

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        role: data.role,
      }),
    })

    if (!res.ok) {
      if (res.status === 409) {
        setServerError('An account with this email already exists.')
      } else {
        setServerError('Something went wrong. Please try again.')
      }
      return
    }

    // Auto sign in after successful registration
    const signInResult = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (signInResult?.error) {
      // Account created but sign-in failed — send to login
      router.push('/login')
      return
    }

    router.push(getRoleDashboard(data.role))
  }

  return (
    <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Create your account</h1>
        <p className="text-gray-400 text-sm mt-1">
          Start training smarter today — it&apos;s free
        </p>
      </div>

      {serverError && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-danger-500/10 border border-danger-500/30 text-danger-400 text-sm">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Role selector */}
        <div>
          <p className="block text-sm font-medium text-gray-300 mb-2">I am a…</p>
          <div className="grid grid-cols-2 gap-3">
            {/* Athlete */}
            <button
              type="button"
              onClick={() => setValue('role', 'ATHLETE', { shouldValidate: true })}
              className={`relative flex flex-col items-center gap-2 px-4 py-4 rounded-xl border-2 transition-all duration-150 ${
                selectedRole === 'ATHLETE'
                  ? 'border-volt-400 bg-volt-400/10 text-volt-400'
                  : 'border-charcoal-700/50 bg-charcoal-800/30 text-gray-400 hover:border-charcoal-600 hover:text-white'
              }`}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="5" r="2" />
                <path d="M12 7v5" />
                <path d="M8 12l1.5 5 2.5-3 2.5 3L16 12" />
                <path d="M9 10l-2 2 2 1" />
                <path d="M15 10l2 2-2 1" />
              </svg>
              <span className="text-sm font-semibold">Athlete</span>
              {selectedRole === 'ATHLETE' && (
                <span className="absolute top-2 right-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 6L9 17l-5-5"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </button>

            {/* Coach */}
            <button
              type="button"
              onClick={() => setValue('role', 'COACH', { shouldValidate: true })}
              className={`relative flex flex-col items-center gap-2 px-4 py-4 rounded-xl border-2 transition-all duration-150 ${
                selectedRole === 'COACH'
                  ? 'border-volt-400 bg-volt-400/10 text-volt-400'
                  : 'border-charcoal-700/50 bg-charcoal-800/30 text-gray-400 hover:border-charcoal-600 hover:text-white'
              }`}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 2h6a1 1 0 011 1v1a1 1 0 01-1 1H9a1 1 0 01-1-1V3a1 1 0 011-1z" />
                <path d="M8 4H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2" />
                <line x1="9" y1="12" x2="15" y2="12" />
                <line x1="9" y1="16" x2="13" y2="16" />
              </svg>
              <span className="text-sm font-semibold">Coach</span>
              {selectedRole === 'COACH' && (
                <span className="absolute top-2 right-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 6L9 17l-5-5"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </button>
          </div>
          {errors.role && (
            <p className="mt-1.5 text-xs text-danger-400">{errors.role.message}</p>
          )}
        </div>

        {/* Name row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-1.5">
              First name
            </label>
            <input
              {...register('firstName')}
              id="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="Jordan"
              className="input-field"
            />
            {errors.firstName && (
              <p className="mt-1.5 text-xs text-danger-400">{errors.firstName.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-1.5">
              Last name
            </label>
            <input
              {...register('lastName')}
              id="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Smith"
              className="input-field"
            />
            {errors.lastName && (
              <p className="mt-1.5 text-xs text-danger-400">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1.5">
            Email address
          </label>
          <input
            {...register('email')}
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input-field"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-danger-400">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1.5">
            Password
          </label>
          <input
            {...register('password')}
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            className="input-field"
          />
          {errors.password && (
            <p className="mt-1.5 text-xs text-danger-400">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Confirm password
          </label>
          <input
            {...register('confirmPassword')}
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            className="input-field"
          />
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-danger-400">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full btn-volt py-2.5 flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-black"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-volt-400 hover:text-volt-300 font-medium transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
