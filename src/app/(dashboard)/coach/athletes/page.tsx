import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import Link from 'next/link'
import { Users, Search, Filter, ChevronRight, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ReadinessBadge } from '@/components/dashboard/readiness-badge'
import { Progress } from '@/components/ui/progress'
import { formatPosition, formatRelativeTime } from '@/lib/utils'

async function getCoachAthletes(userId: string) {
  const coach = await db.coachProfile.findUnique({
    where: { userId },
    include: {
      assignments: {
        where: { isActive: true },
        include: {
          team: {
            include: {
              organization: { select: { name: true } },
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
      },
    },
  })

  return coach
}

export default async function CoachAthletesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const coach = await getCoachAthletes(session.user.id)
  if (!coach) redirect('/coach/dashboard')

  // Deduplicate athletes
  const athleteMap = new Map<string, {
    id: string
    firstName: string
    lastName: string
    primaryPosition: string
    photoUrl: string | null
    iqScore: number
    readinessStatus: string
    trend: number
    completionPct: number
    streakDays: number
    lastActive: Date | null
    teamName: string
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
        trend: latestIQ?.recentTrend ?? 0,
        completionPct: latestIQ?.completionPct ?? 0,
        streakDays: a.streaks?.currentStreak ?? 0,
        lastActive: a.moduleAttempts[0]?.completedAt ?? null,
        teamName: assignment.team?.name ?? '',
      })
    })
  })

  const athletes = Array.from(athleteMap.values()).sort((a, b) => {
    // Sort at-risk first, then by IQ score
    if (a.readinessStatus === 'AT_RISK' && b.readinessStatus !== 'AT_RISK') return -1
    if (b.readinessStatus === 'AT_RISK' && a.readinessStatus !== 'AT_RISK') return 1
    return b.iqScore - a.iqScore
  })

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Athletes</h1>
          <p className="text-muted-foreground mt-1">{athletes.length} athletes across your program</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['All', 'At Risk', 'Almost Ready', 'Ready'].map((filter) => (
          <Button key={filter} variant={filter === 'All' ? 'volt' : 'outline'} size="sm">
            {filter}
            {filter !== 'All' && (
              <span className="ml-1.5 text-xs opacity-70">
                {filter === 'At Risk'
                  ? athletes.filter((a) => a.readinessStatus === 'AT_RISK').length
                  : filter === 'Almost Ready'
                  ? athletes.filter((a) => a.readinessStatus === 'ALMOST_READY').length
                  : athletes.filter((a) => a.readinessStatus === 'READY').length}
              </span>
            )}
          </Button>
        ))}
      </div>

      {/* Athletes grid */}
      <div className="grid gap-4">
        {athletes.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No athletes yet</h3>
            <p className="text-muted-foreground text-sm">
              Assign modules to teams to start tracking athlete progress.
            </p>
          </div>
        ) : (
          athletes.map((athlete) => (
            <Link key={athlete.id} href={`/coach/athletes/${athlete.id}`}>
              <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-4 hover:border-charcoal-700 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <Avatar className="w-12 h-12 flex-shrink-0">
                    <AvatarImage src={athlete.photoUrl ?? undefined} />
                    <AvatarFallback className="text-sm font-bold">
                      {athlete.firstName[0]}{athlete.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">
                        {athlete.firstName} {athlete.lastName}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {formatPosition(athlete.primaryPosition)}
                      </Badge>
                      <Badge variant="secondary" className="text-xs hidden sm:inline-flex">
                        {athlete.teamName}
                      </Badge>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-[200px]">
                        <Progress value={athlete.completionPct} className="h-1.5" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(athlete.completionPct)}% complete
                      </span>
                      {athlete.lastActive && (
                        <span className="text-xs text-muted-foreground hidden sm:block">
                          Active {formatRelativeTime(athlete.lastActive)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Score + Status */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-center hidden sm:block">
                      <div
                        className={`text-lg font-black ${
                          athlete.iqScore >= 80
                            ? 'text-volt-400'
                            : athlete.iqScore >= 65
                            ? 'text-yellow-400'
                            : 'text-red-400'
                        }`}
                      >
                        {Math.round(athlete.iqScore)}
                      </div>
                      <div className="flex items-center justify-center gap-0.5">
                        {athlete.trend > 2 ? (
                          <TrendingUp className="w-3 h-3 text-volt-400" />
                        ) : athlete.trend < -2 ? (
                          <TrendingDown className="w-3 h-3 text-red-400" />
                        ) : (
                          <Minus className="w-3 h-3 text-muted-foreground" />
                        )}
                        <span className="text-[10px] text-muted-foreground">IQ</span>
                      </div>
                    </div>

                    <ReadinessBadge status={athlete.readinessStatus as never} />

                    <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
