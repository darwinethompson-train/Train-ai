import Link from 'next/link'
import {
  Zap,
  Brain,
  Target,
  BarChart3,
  Users,
  Play,
  CheckCircle,
  ArrowRight,
  ChevronRight,
  Star,
  Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const features = [
  {
    icon: Play,
    title: 'Film-to-Learning Engine',
    description:
      'Upload film, notes, or diagrams. AI instantly generates position-specific quizzes, study guides, and learning modules your athletes can complete from their phone.',
    accent: 'text-volt-400',
    bg: 'bg-volt-500/10',
    border: 'border-volt-500/20',
  },
  {
    icon: Brain,
    title: 'Sports IQ Scoring',
    description:
      'Every athlete gets a measurable Sports IQ score across fronts, coverages, assignments, and situational awareness. Track trends, identify gaps, predict readiness.',
    accent: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
  },
  {
    icon: Target,
    title: 'Decision Training',
    description:
      'Build the mental side of the game. Coverage ID, blitz pickup, progression reads, run fits — all trained systematically through adaptive daily reps.',
    accent: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
  },
  {
    icon: BarChart3,
    title: 'Coach Dashboard',
    description:
      'See exactly who understands your scheme and who doesn\'t. Heatmaps, concept gaps, completion tracking, and exportable readiness reports.',
    accent: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
  },
  {
    icon: Users,
    title: 'Multi-Team Platform',
    description:
      'Run your entire organization. Multiple teams, position groups, coaches, and athletes — all under one roof with role-based access.',
    accent: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
  },
  {
    icon: Shield,
    title: 'Readiness Signals',
    description:
      'Ready. Almost Ready. At Risk. Real-time readiness status for every athlete based on performance, consistency, and recent trends.',
    accent: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
  },
]

const stats = [
  { value: '94%', label: 'Athlete completion rate' },
  { value: '3.2x', label: 'Faster concept retention' },
  { value: '40%', label: 'Fewer mental errors reported' },
  { value: '8min', label: 'Average daily session' },
]

const positions = [
  { abbr: 'QB', name: 'Quarterback', focus: 'Progressions, Reads, Protection' },
  { abbr: 'RB', name: 'Running Back', focus: 'Assignments, Blitz Pickup, Routes' },
  { abbr: 'WR', name: 'Wide Receiver', focus: 'Coverages, Route Adjustments, Signals' },
  { abbr: 'DB', name: 'Defensive Back', focus: 'Coverage ID, Keys, Technique' },
  { abbr: 'LB', name: 'Linebacker', focus: 'Fronts, Run Fits, Blitzes' },
]

const testimonials = [
  {
    quote: "Train AI changed how I study film. I went from barely passing install tests to leading my position group. My coach noticed.",
    name: 'Marcus T.',
    role: 'D1 Wide Receiver',
    rating: 5,
  },
  {
    quote: "This is the tool I've been looking for. I can see exactly where each athlete is struggling and send targeted modules within minutes.",
    name: 'Coach D. Williams',
    role: 'Offensive Coordinator, HS Program',
    rating: 5,
  },
  {
    quote: "Every team in our conference runs some form of film study. We now have a system that actually measures if they're learning it.",
    name: 'Coach R. Jackson',
    role: 'Head Coach, 6A Program',
    rating: 5,
  },
]

const pricingPlans = [
  {
    name: 'Starter',
    price: '$49',
    period: '/month',
    description: 'Perfect for individual coaches and small programs',
    features: [
      'Up to 25 athletes',
      '2 teams',
      '20 modules per month',
      '50 AI generations',
      'Basic analytics',
      'Email support',
    ],
    cta: 'Start free trial',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$149',
    period: '/month',
    description: 'For serious programs ready to build a competitive edge',
    features: [
      'Up to 75 athletes',
      '5 teams',
      '100 modules per month',
      '200 AI generations',
      'Advanced analytics',
      'Custom branding',
      'Priority support',
    ],
    cta: 'Start free trial',
    popular: true,
  },
  {
    name: 'Elite',
    price: '$349',
    period: '/month',
    description: 'Full-scale platform for high-performance organizations',
    features: [
      'Up to 250 athletes',
      '20 teams',
      'Unlimited modules',
      'Unlimited AI generations',
      'Full analytics suite',
      'API access',
      'Dedicated support',
    ],
    cta: 'Contact us',
    popular: false,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-charcoal-950 text-foreground">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-charcoal-950/90 backdrop-blur-md border-b border-charcoal-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-volt-500 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-charcoal-950 fill-current" />
              </div>
              <span className="font-bold text-lg tracking-tight">Train AI</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
              <Link href="#positions" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Positions</Link>
              <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get started <ArrowRight className="w-3.5 h-3.5" /></Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(34,197,94,0.12)_0%,transparent_60%)] pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-volt-500/50 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 mx-auto" variant="default">
            <Zap className="w-3 h-3 mr-1" />
            The Intelligence Layer for Sports Learning
          </Badge>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight mb-6">
            Film in.{' '}
            <span className="text-gradient">Sports IQ</span>{' '}
            out.
          </h1>

          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
            Train AI transforms coaching material — film, installs, playbooks — into measurable
            athlete intelligence. Build faster learners, close understanding gaps, and win games
            in the classroom before you win them on the field.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/register">
              <Button size="xl" className="volt-glow">
                Start free trial
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="xl" variant="outline">
                See how it works
              </Button>
            </Link>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-black text-volt-400">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POSITIONS */}
      <section id="positions" className="py-20 border-y border-charcoal-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Football First</Badge>
            <h2 className="text-3xl font-bold mb-3">Built for every position</h2>
            <p className="text-muted-foreground">
              Position-specific intelligence training for the full roster
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {positions.map((pos) => (
              <div
                key={pos.abbr}
                className="group flex items-center gap-4 bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-4 hover:border-volt-500/30 hover:bg-charcoal-800/60 transition-all duration-200 min-w-[200px]"
              >
                <div className="w-12 h-12 bg-volt-500/10 border border-volt-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-volt-400 font-black text-sm">{pos.abbr}</span>
                </div>
                <div>
                  <div className="font-semibold text-sm text-foreground">{pos.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{pos.focus}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">Platform</Badge>
            <h2 className="text-4xl font-bold mb-4">Everything your program needs</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From film room to game day. Train AI closes the gap between talent and understanding.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group p-6 rounded-xl border ${feature.border} bg-charcoal-900/40 hover:bg-charcoal-900/70 transition-all duration-200`}
              >
                <div className={`w-11 h-11 ${feature.bg} border ${feature.border} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-5 h-5 ${feature.accent}`} />
                </div>
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="py-20 bg-charcoal-900/30 border-y border-charcoal-800/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">How Train AI works</h2>
            <p className="text-muted-foreground">Simple for coaches. Powerful for programs.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Coach uploads material',
                desc: 'Add film clips, install notes, playbook pages, or coaching diagrams. Any format works.',
              },
              {
                step: '02',
                title: 'AI builds learning modules',
                desc: 'Train AI generates position-specific quizzes, flashcards, and concept checks in seconds.',
              },
              {
                step: '03',
                title: 'Athletes train. You track.',
                desc: "Athletes complete modules on their phones. You see who's ready and who isn't — in real time.",
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-6xl font-black text-charcoal-800 mb-4 leading-none">{item.step}</div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">Built with the field in mind</h2>
            <p className="text-muted-foreground">What athletes and coaches are saying</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-volt-400 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-foreground/90 mb-5">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 bg-charcoal-900/30 border-t border-charcoal-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-4">Pricing</Badge>
            <h2 className="text-4xl font-bold mb-3">Invest in understanding</h2>
            <p className="text-muted-foreground text-lg">
              Start with a 14-day free trial. No credit card required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 border transition-all ${
                  plan.popular
                    ? 'border-volt-500/40 bg-volt-500/5 shadow-lg shadow-volt-500/10'
                    : 'border-charcoal-800/50 bg-charcoal-900/40'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="text-xs font-bold">Most Popular</Badge>
                  </div>
                )}
                <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                <p className="text-xs text-muted-foreground mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-volt-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register">
                  <Button
                    variant={plan.popular ? 'default' : 'outline'}
                    className="w-full"
                  >
                    {plan.cta}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,197,94,0.10)_0%,transparent_70%)] pointer-events-none" />
        <div className="relative max-w-3xl mx-auto px-4">
          <div className="w-16 h-16 bg-volt-500/10 border border-volt-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Zap className="w-8 h-8 text-volt-400" />
          </div>
          <h2 className="text-4xl font-black mb-4">
            The field rewards{' '}
            <span className="text-gradient">preparation</span>.
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Train AI is where champions prepare. Start building the mental game today.
          </p>
          <Link href="/register">
            <Button size="xl" className="volt-glow">
              Get started free
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-charcoal-800/50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-volt-500 rounded-md flex items-center justify-center">
                <Zap className="w-4 h-4 text-charcoal-950 fill-current" />
              </div>
              <span className="font-bold text-sm">Train AI</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              &copy; {new Date().getFullYear()} Train AI. Built for athletes. Powered by intelligence.
            </p>
            <div className="flex gap-6">
              <Link href="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</Link>
              <Link href="/login" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Sign in</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
