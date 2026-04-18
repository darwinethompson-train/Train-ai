'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Zap, ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['ATHLETE', 'COACH']),
})

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'ATHLETE' },
  })

  const selectedRole = watch('role')

  async function onSubmit(data: RegisterForm) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const err = await res.json()
      toast({
        title: 'Registration failed',
        description: err.error || 'Something went wrong. Please try again.',
        variant: 'destructive',
      })
      return
    }

    toast({
      title: 'Account created!',
      description: 'Welcome to Train AI. Signing you in...',
    })

    // Auto sign-in after registration
    const { signIn } = await import('next-auth/react')
    await signIn('credentials', {
      email: data.email,
      password: data.password,
      callbackUrl: data.role === 'COACH' ? '/coach/dashboard' : '/athlete/dashboard',
    })
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-charcoal-900/80 border border-charcoal-800/60 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 bg-volt-500/10 border border-volt-500/20 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-volt-400" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center text-foreground mb-1">Create your account</h1>
        <p className="text-muted-foreground text-center text-sm mb-8">
          Join Train AI and start mastering your game
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Role selector */}
          <div className="space-y-2">
            <Label>I am a...</Label>
            <div className="grid grid-cols-2 gap-3">
              {(['ATHLETE', 'COACH'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setValue('role', role)}
                  className={`relative p-3 rounded-lg border text-sm font-semibold transition-all ${
                    selectedRole === role
                      ? 'border-volt-500/50 bg-volt-500/10 text-volt-400'
                      : 'border-charcoal-700 bg-charcoal-800/50 text-muted-foreground hover:border-charcoal-600'
                  }`}
                >
                  {selectedRole === role && (
                    <Check className="absolute top-2 right-2 w-3 h-3 text-volt-400" />
                  )}
                  {role === 'ATHLETE' ? '🏈 Athlete' : '📋 Coach / Trainer'}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              {...register('name')}
              className={errors.name ? 'border-red-500/50' : ''}
            />
            {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...register('email')}
              className={errors.email ? 'border-red-500/50' : ''}
            />
            {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                {...register('password')}
                className={errors.password ? 'border-red-500/50 pr-10' : 'pr-10'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            Create account
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-5">
          By creating an account you agree to our{' '}
          <Link href="/terms" className="text-volt-400 hover:underline">Terms</Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-volt-400 hover:underline">Privacy Policy</Link>.
        </p>

        <p className="text-center text-sm text-muted-foreground mt-4">
          Already have an account?{' '}
          <Link href="/login" className="text-volt-400 hover:text-volt-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
