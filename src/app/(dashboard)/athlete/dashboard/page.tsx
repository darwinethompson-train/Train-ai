import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import {
  BookOpen,
  Brain,
  Flame,
  Target,
  TrendingUp,
  Clock,
  ChevronRight,
  Play,
  CheckCircle2,
  Zap,
} from 'lucide-react'
import { StatsCard } from '@/components/dashboard/stats-card'
import { IQScoreRing } from '@/components/dashboard/iq-score-ring'
import { ReadinessBadge } from '@/components/dashboard/readiness-badge'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatRelativeTime, formatPosition, formatScore } from '@/lib/utils'
import Link from 'next/link'

async function getAthleteData(userId: string) {
  const athlete = await db.athleteProfile.findUnique({
    where: { userId },
    include: {
      streaks: true,
      iqScores: {
        orderBy: { calculatedAt: 'desc' },
        take: 1,
      },
      moduleAttempts: {
        where: { status: 'COMPLETED' },
        orderBy: { completedAt: 'desc' },
        take: 5,
        include: {
          module: {
            select: { title: true, sport: true, position: true, estimatedMinutes: true },
          },
        },
      },
      rosterEntries: {
        where: { isActive: true },
        include: {
          team: {
            include: {
              assignments: {
                where: { isActive: true },
                include: {
                  module: {
                    select: {
                      id: true,
                      title: true,
                      estimatedMinutes: true,
                      dueDate: true,
                      position: true,
                      _count: { select: { questions: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  })

  return athlete
}

export default async function AthleteDashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const athlete = await getAthleteData(session.user.id)

  if (!athlete) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Zap className="w-12 h-12 text-volt-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold mb-2">Complete your profile</h2>
          <p className="text-muted-foreground text-sm mb-4">Set up your athlete profile to get started.</p>
          <Link href="/athlete/profile">
            <Button>Set up profile</Button>
          </Link>
        </div>
      </div>
    )
  }

  const latestIQ = athlete.iqScores[0]
  const iqScore = latestIQ?.overallScore ?? 0
  const readiness = latestIQ?.readinessStatus ?? 'INSUFFICIENT_DATA'
  const streak = athlete.streaks?.currentStreak ?? 0
  const totalCompleted = athlete.moduleAttempts.length

  // Gather assigned modules not yet completed
  const completedModuleIds = new Set(athlete.moduleAttempts.map((a) => a.module.title))
  const assignedModules = athlete.rosterEntries
    .flatMap((r) => r.team.assignments)
    .map((a) => a.module)
    .filter((m) => !completedModuleIds.has(m.title))
    .slice(0, 4)

  const firstName = athlete.firstName

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">
            Good {getTimeOfDay()}, {firstName}.
          </h1>
          <p className="text-muted-foreground mt-1">
            {assignedModules.length > 0
              ? `You have ${assignedModules.length} module${assignedModules.length > 1 ? 's' : ''} to complete today.`
              : "You're all caught up. Great work."}
          </p>
        </div>
        <ReadinessBadge status={readiness} />
      </div>

      {/* IQ Score + Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* IQ Score */}
        <div className="metric-card col-span-1 flex flex-col items-center justify-center py-8 lg:row-span-1">
          <IQScoreRing score={iqScore} size="lg" />
          <div className="mt-4 text-center">
            <div className="text-sm font-semibold text-foreground">Sports IQ Score</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {latestIQ
                ? `Updated ${formatRelativeTime(latestIQ.calculatedAt)}`
                : 'Complete modules to build your score'}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatsCard
            title="Modules Completed"
            value={totalCompleted}
            subtitle="All time"
            icon={BookOpen}
            accent="volt"
          />
          <StatsCard
            title="Current Streak"
            value={`${streak} days`}
            subtitle={streak > 0 ? "Keep it going!" : "Start today"}
            icon={Flame}
            accent="orange"
          />
          <StatsCard
            title="Total Training"
            value={`${Math.round((athlete.streaks?.totalMinutes ?? 0) / 60)}h`}
            subtitle={`${athlete.streaks?.totalMinutes ?? 0} total minutes`}
            icon={Clock}
            accent="blue"
          />
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Assigned modules */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Assigned Modules</h2>
            <Link href="/athlete/modules">
              <Button variant="ghost" size="sm" className="text-volt-400">
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {assignedModules.length === 0 ? (
            <div className="metric-card text-center py-12">
              <CheckCircle2 className="w-10 h-10 text-volt-400 mx-auto mb-3" />
              <h3 className="font-semibold mb-1">All caught up!</h3>
              <p className="text-sm text-muted-foreground">No pending modules. Check back soon.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignedModules.map((module) => (
                <Link key={module.id} href={`/athlete/modules/${module.id}`}>
                  <div className="metric-card cursor-pointer hover:border-volt-500/30 group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-volt-500/10 border border-volt-500/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-volt-500/20 transition-colors">
                        <BookOpen className="w-5 h-5 text-volt-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm truncate">{module.title}</div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {module.estimatedMinutes} min
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {module._count.questions} questions
                          </span>
                          {module.dueDate && (
                            <Badge variant="warning" className="text-xs py-0 h-4">
                              Due {formatRelativeTime(module.dueDate)}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Play className="w-4 h-4 text-volt-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Recent activity + Position info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Position */}
          <div className="metric-card">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-volt-400" />
              Your Position
            </h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-volt-500/10 border border-volt-500/20 rounded-xl flex items-center justify-center">
                <span className="text-volt-400 font-black text-lg">
                  {formatPosition(athlete.primaryPosition)}
                </span>
              </div>
              <div>
                <div className="font-bold">
                  {athlete.primaryPosition.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </div>
                <div className="text-xs text-muted-foreground">{athlete.primarySport}</div>
              </div>
            </div>

            {/* Concept breakdown */}
            <div className="space-y-3">
              {[
                { label: 'Coverage ID', score: latestIQ?.completionPct ?? 0 },
                { label: 'Fronts Recognition', score: Math.max(0, (latestIQ?.completionPct ?? 0) - 10) },
                { label: 'Assignments', score: Math.max(0, (latestIQ?.completionPct ?? 0) + 5) },
              ].map((concept) => (
                <div key={concept.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{concept.label}</span>
                    <span className="font-semibold">{Math.round(Math.min(100, concept.score))}%</span>
                  </div>
                  <Progress value={Math.min(100, concept.score)} className="h-1.5" />
                </div>
              ))}
            </div>
          </div>

          {/* Recent completions */}
          <div className="metric-card">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-volt-400" />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {athlete.moduleAttempts.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No completed modules yet. Start training!
                </p>
              ) : (
                athlete.moduleAttempts.slice(0, 4).map((attempt) => (
                  <div key={attempt.id} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-volt-500/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-volt-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{attempt.module.title}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {attempt.completedAt ? formatRelativeTime(attempt.completedAt) : 'In progress'}
                      </div>
                    </div>
                    {attempt.score !== null && (
                      <span className="text-xs font-bold text-volt-400">{formatScore(attempt.score)}</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function getTimeOfDay() {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}
