import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import Link from 'next/link'
import {
  Users,
  BookOpen,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Plus,
  Brain,
  Target,
  BarChart3,
  Zap,
  Clock,
} from 'lucide-react'
import { StatsCard } from '@/components/dashboard/stats-card'
import { ReadinessBadge } from '@/components/dashboard/readiness-badge'
import { IQScoreRing } from '@/components/dashboard/iq-score-ring'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatPosition, formatRelativeTime, formatScore } from '@/lib/utils'

async function getCoachData(userId: string) {
  const coach = await db.coachProfile.findUnique({
    where: { userId },
    include: {
      user: { select: { name: true, image: true } },
      modules: {
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          _count: { select: { attempts: true, assignments: true } },
          attempts: {
            where: { status: 'COMPLETED' },
            select: { score: true },
          },
        },
      },
      assignments: {
        where: { isActive: true },
        include: {
          team: {
            include: {
              rosterEntries: {
                where: { isActive: true },
                include: {
                  athlete: {
                    include: {
                      iqScores: { orderBy: { calculatedAt: 'desc' }, take: 1 },
                      streaks: true,
                      moduleAttempts: {
                        where: { status: 'COMPLETED' },
                        orderBy: { completedAt: 'desc' },
                        take: 1,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        take: 3,
      },
    },
  })

  return coach
}

export default async function CoachDashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const coach = await getCoachData(session.user.id)

  if (!coach) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Zap className="w-12 h-12 text-volt-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold mb-2">Set up your coach profile</h2>
          <p className="text-muted-foreground text-sm mb-4">Complete your profile to access the coach dashboard.</p>
          <Link href="/coach/profile/setup">
            <Button>Set up profile</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Gather all athletes from assignments
  const athleteMap = new Map<string, {
    id: string
    firstName: string
    lastName: string
    primaryPosition: string
    photoUrl: string | null
    iqScore: number
    readinessStatus: string
    lastActive: Date | null
    completionPct: number
  }>()

  coach.assignments.forEach((assignment) => {
    assignment.team?.rosterEntries.forEach((entry) => {
      const a = entry.athlete
      const latestIQ = a.iqScores[0]
      athleteMap.set(a.id, {
        id: a.id,
        firstName: a.firstName,
        lastName: a.lastName,
        primaryPosition: a.primaryPosition,
        photoUrl: a.photoUrl,
        iqScore: latestIQ?.overallScore ?? 0,
        readinessStatus: latestIQ?.readinessStatus ?? 'INSUFFICIENT_DATA',
        lastActive: a.moduleAttempts[0]?.completedAt ?? null,
        completionPct: latestIQ?.completionPct ?? 0,
      })
    })
  })

  const athletes = Array.from(athleteMap.values())
  const readyCount = athletes.filter((a) => a.readinessStatus === 'READY').length
  const atRiskCount = athletes.filter((a) => a.readinessStatus === 'AT_RISK').length
  const avgScore = athletes.length > 0
    ? athletes.reduce((sum, a) => sum + a.iqScore, 0) / athletes.length
    : 0

  const firstName = coach.firstName

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">
            Coach {firstName}&apos;s Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time readiness and learning overview for your program
          </p>
        </div>
        <Link href="/coach/modules/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> New Module
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Total Athletes"
          value={athletes.length}
          subtitle="Active roster"
          icon={Users}
          accent="volt"
        />
        <StatsCard
          title="Ready"
          value={readyCount}
          subtitle={`${athletes.length > 0 ? Math.round((readyCount / athletes.length) * 100) : 0}% of team`}
          icon={CheckCircle}
          accent="volt"
        />
        <StatsCard
          title="At Risk"
          value={atRiskCount}
          subtitle="Need attention"
          icon={AlertTriangle}
          accent="red"
        />
        <StatsCard
          title="Avg IQ Score"
          value={Math.round(avgScore)}
          subtitle="Team average"
          icon={Brain}
          accent="blue"
        />
      </div>

      {/* Main content */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Roster readiness */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Team Readiness</h2>
            <Link href="/coach/athletes">
              <Button variant="ghost" size="sm" className="text-volt-400">
                Full roster <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider px-4 py-3 border-b border-charcoal-800/50">
              <div className="col-span-5">Athlete</div>
              <div className="col-span-2 text-center">Pos</div>
              <div className="col-span-2 text-center">IQ</div>
              <div className="col-span-3 text-center">Status</div>
            </div>

            {athletes.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">
                No athletes on roster yet.
              </div>
            ) : (
              <div className="divide-y divide-charcoal-800/30">
                {athletes.slice(0, 8).map((athlete) => (
                  <Link key={athlete.id} href={`/coach/athletes/${athlete.id}`}>
                    <div className="grid grid-cols-12 items-center px-4 py-3 hover:bg-charcoal-800/40 transition-colors cursor-pointer">
                      {/* Name */}
                      <div className="col-span-5 flex items-center gap-3">
                        <Avatar className="w-7 h-7">
                          <AvatarImage src={athlete.photoUrl ?? undefined} />
                          <AvatarFallback className="text-[10px]">
                            {athlete.firstName[0]}{athlete.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium">
                            {athlete.firstName} {athlete.lastName}
                          </div>
                          {athlete.lastActive && (
                            <div className="text-[10px] text-muted-foreground">
                              {formatRelativeTime(athlete.lastActive)}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Position */}
                      <div className="col-span-2 text-center">
                        <span className="text-xs font-bold text-muted-foreground">
                          {formatPosition(athlete.primaryPosition)}
                        </span>
                      </div>

                      {/* IQ Score */}
                      <div className="col-span-2 text-center">
                        <span
                          className={`text-sm font-bold ${
                            athlete.iqScore >= 80
                              ? 'text-volt-400'
                              : athlete.iqScore >= 65
                              ? 'text-yellow-400'
                              : 'text-red-400'
                          }`}
                        >
                          {Math.round(athlete.iqScore)}
                        </span>
                      </div>

                      {/* Readiness */}
                      <div className="col-span-3 flex justify-center">
                        <ReadinessBadge status={athlete.readinessStatus as never} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Team IQ overview */}
          <div className="metric-card text-center">
            <h3 className="font-semibold text-sm mb-4 text-left flex items-center gap-2">
              <Brain className="w-4 h-4 text-volt-400" /> Team IQ
            </h3>
            <IQScoreRing score={avgScore} size="md" />
            <p className="text-xs text-muted-foreground mt-3">Team average score</p>

            {/* Breakdown */}
            <div className="space-y-2.5 mt-5 text-left">
              {[
                { label: 'Ready', count: readyCount, total: athletes.length, color: 'bg-volt-500' },
                {
                  label: 'Almost Ready',
                  count: athletes.filter((a) => a.readinessStatus === 'ALMOST_READY').length,
                  total: athletes.length,
                  color: 'bg-yellow-500',
                },
                { label: 'At Risk', count: atRiskCount, total: athletes.length, color: 'bg-red-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                  <div className="h-1.5 bg-charcoal-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full`}
                      style={{
                        width: item.total > 0 ? `${(item.count / item.total) * 100}%` : '0%',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent modules */}
          <div className="metric-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-volt-400" /> My Modules
              </h3>
              <Link href="/coach/modules">
                <Button variant="ghost" size="sm" className="text-xs text-volt-400 h-6 px-2">
                  View all
                </Button>
              </Link>
            </div>

            {coach.modules.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-xs text-muted-foreground mb-3">No modules yet.</p>
                <Link href="/coach/modules/new">
                  <Button size="sm" variant="volt">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Create module
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {coach.modules.map((mod) => {
                  const avgScore = mod.attempts.length > 0
                    ? mod.attempts.reduce((s, a) => s + (a.score ?? 0), 0) / mod.attempts.length
                    : 0
                  return (
                    <Link key={mod.id} href={`/coach/modules/${mod.id}`}>
                      <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-charcoal-800/40 transition-colors cursor-pointer group">
                        <div className="w-8 h-8 bg-charcoal-800 rounded-lg flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{mod.title}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {mod._count.attempts} attempts · {avgScore > 0 ? formatScore(avgScore) + ' avg' : 'No scores'}
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
