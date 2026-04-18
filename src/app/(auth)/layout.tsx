import Link from 'next/link'
import { Zap } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      {/* Background */}
      <div className="fixed inset-0 bg-volt-glow opacity-30 pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.08)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 p-6">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="w-8 h-8 bg-volt-500 rounded-lg flex items-center justify-center group-hover:bg-volt-400 transition-colors">
            <Zap className="w-5 h-5 text-charcoal-950 fill-current" />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight">Train AI</span>
        </Link>
      </header>

      {/* Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-6 text-center">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Train AI. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
