import Link from 'next/link'
import Image from 'next/image'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col items-center justify-center px-4 py-12">
      {/* Subtle radial green glow behind the form */}
      <div
        className="fixed inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(34,197,94,0.08) 0%, transparent 60%)',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <Link href="/" className="flex items-center gap-3 group">
            <Image src="/logo.svg" alt="Train AI Logo" width={40} height={40} className="h-10 w-10" />
            <span className="font-bold text-white text-2xl tracking-tight">
              Train{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #22c55e, #4ade80)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                AI
              </span>
            </span>
          </Link>
        </div>

        {/* Page content */}
        {children}
      </div>
    </div>
  )
}
