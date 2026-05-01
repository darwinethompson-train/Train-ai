import Link from 'next/link'
import Image from 'next/image'

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b border-charcoal-800/40 bg-charcoal-950/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image src="/logo.svg" alt="Train AI Logo" width={32} height={32} className="h-8 w-8" />
          <span className="font-bold text-white text-lg tracking-tight">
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

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="btn-ghost hidden sm:inline-flex"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="btn-volt"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  )
}

// ─── Mock IQ Dashboard Card ────────────────────────────────────────────────────

function MockDashboardCard() {
  return (
    <div className="glass-card p-6 w-full max-w-sm mx-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
            Sports IQ Score
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-bold text-white">847</span>
            <span className="text-sm text-volt-400 font-semibold">+12 this week</span>
          </div>
        </div>
        <div className="h-14 w-14 rounded-full flex items-center justify-center border-4 border-volt-400/30 bg-volt-400/10">
          <span className="text-volt-400 text-lg font-bold">A+</span>
        </div>
      </div>

      {/* Progress bars */}
      <div className="space-y-3 mb-5">
        {[
          { label: 'Play Recognition', score: 92 },
          { label: 'Route Concepts', score: 78 },
          { label: 'Situational Reads', score: 85 },
        ].map(({ label, score }) => (
          <div key={label}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-400">{label}</span>
              <span className="text-xs font-semibold text-white">{score}%</span>
            </div>
            <div className="h-1.5 bg-charcoal-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-volt-400 rounded-full"
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Streak badge */}
      <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-volt-400/5 border border-volt-400/20">
        <div className="flex items-center gap-2">
          <span className="text-base">🔥</span>
          <span className="text-sm text-white font-medium">7-day streak</span>
        </div>
        <span className="status-ready">Ready</span>
      </div>
    </div>
  )
}

// ─── Feature Card ─────────────────────────────────────────────────────────────

interface FeatureCardProps {
  icon: React.ReactNode
  title: string
  description: string
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="glass-card p-6 hover:border-charcoal-700/70 transition-all duration-200 group">
      <div className="h-11 w-11 rounded-xl bg-volt-400/10 border border-volt-400/20 flex items-center justify-center mb-4 group-hover:bg-volt-400/15 transition-colors">
        <span className="text-volt-400">{icon}</span>
      </div>
      <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </div>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function BrainIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2a2.5 2.5 0 015 0 2.5 2.5 0 014 2 2.5 2.5 0 012 4 2.5 2.5 0 010 4 2.5 2.5 0 01-2 4 2.5 2.5 0 01-4 2 2.5 2.5 0 01-5 0 2.5 2.5 0 01-4-2 2.5 2.5 0 01-2-4 2.5 2.5 0 010-4 2.5 2.5 0 012-4 2.5 2.5 0 014-2z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

function TrophyIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 010-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 000-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0012 0V2z" />
    </svg>
  )
}

function ChartBarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-charcoal-950 text-white">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Ambient glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(34,197,94,0.1) 0%, transparent 60%)',
          }}
        />

        <div className="relative max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Copy */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-volt-400/10 border border-volt-400/25 text-volt-400 text-xs font-semibold mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-volt-400 animate-pulse" />
                AI-Powered Sports Training
              </div>

              <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-4">
                Train Smarter.{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #22c55e, #4ade80)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Play Sharper.
                </span>
              </h1>

              <p className="text-xl text-gray-400 leading-relaxed mb-8 max-w-lg">
                Sports Intelligence Platform — AI-powered quizzes, personalized IQ scores, and
                real-time coach analytics built for competitive athletes.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="btn-volt px-6 py-3 text-base font-semibold"
                >
                  Start Free Trial
                </Link>
                <button className="btn-outline px-6 py-3 text-base font-semibold flex items-center gap-2">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
                  </svg>
                  Watch Demo
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-5">
                No credit card required &bull; Free for athletes
              </p>
            </div>

            {/* Mock dashboard card */}
            <div className="flex justify-center lg:justify-end">
              <MockDashboardCard />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 border-t border-charcoal-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Everything you need to elevate your game
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Purpose-built tools that turn hours of film study into minutes of targeted AI training.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<BrainIcon />}
              title="AI-Powered Quizzes"
              description="Coaches upload playbooks and our AI generates custom quizzes, flashcards, and situational reads — no manual work required."
            />
            <FeatureCard
              icon={<TrophyIcon />}
              title="Sports IQ Score"
              description="A dynamic, data-driven score that tracks knowledge retention, consistency, and concept mastery across every module."
            />
            <FeatureCard
              icon={<ChartBarIcon />}
              title="Coach Analytics"
              description="Real-time dashboards showing individual and team readiness, completion rates, and concept weak spots at a glance."
            />
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-charcoal-900/40 border-y border-charcoal-800/50">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { value: '500+', label: 'Athletes' },
              { value: '98%', label: 'Pass Rate' },
              { value: '10min', label: 'Avg Session' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p
                  className="text-4xl lg:text-5xl font-extrabold mb-2"
                  style={{
                    background: 'linear-gradient(135deg, #22c55e, #4ade80)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {value}
                </p>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(34,197,94,0.07) 0%, transparent 70%)',
          }}
        />
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to elevate your football IQ?
          </h2>
          <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
            Join hundreds of athletes already training with Train AI and start building the mental
            edge your game demands.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="btn-volt px-8 py-3.5 text-base font-semibold"
            >
              Get Started Free
            </Link>
            <Link
              href="/login"
              className="btn-outline px-8 py-3.5 text-base font-semibold"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-charcoal-800/50 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-volt-400 flex items-center justify-center">
              <span className="text-black font-bold text-xs leading-none">T</span>
            </div>
            <span className="font-bold text-white text-sm tracking-tight">Train AI</span>
          </div>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Train AI. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-sm text-gray-500">
            <Link href="/login" className="hover:text-gray-300 transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-gray-300 transition-colors">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
