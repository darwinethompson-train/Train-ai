import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatsCard } from '@/components/dashboard/stats-card'
import { ReadinessBadge } from '@/components/dashboard/readiness-badge'
import { IQScoreRing } from '@/components/dashboard/iq-score-ring'
import { Button } from '@/components/ui/button'
import { formatDate, formatScore, positionLabel, getScoreBgColor, getReadinessLabel } from '@/lib/utils'
import type { ReadinessStatus } from '@prisma/client'

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default async function AthleteDashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const athlete = await db.athleteProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      iqScore: true,
      learningStreak: true,
    },
  })

  if (!athlete) redirect('/login')

  // Get recent 5 completed attempts with module info
  const recentAttempts = await db.moduleAttempt.findMany({
    where: {
      athleteId: athlete.id,
      status: 'COMPLETED',
    },
    orderBy: { completedAt: 'desc' },
    take: 5,
    include: {
      module: { select: { id: true, title: true, passingScore: true } },
    },
  })

  // Get completed module IDs for this athlete
  const completedModuleIds = await db.moduleAttempt.findMany({
    where: { athleteId: athlete.id, status: 'COMPLETED' },
    select: { moduleId: true },
    distinct: ['moduleId'],
  })
  const completedIds = new Set(completedModuleIds.map((a) => a.moduleId))

  // Find athlete's teams via roster entries
  const rosterEntries = await db.rosterEntry.findMany({
    where: { athleteId: athlete.id, isActive: true },
    select: { teamId: true },
  })
  const teamIds = rosterEntries.map((r) => r.teamId)

  // Get published modules assigned to athlete's teams, not yet completed
  const upcomingModules = await db.learningModule.findMany({
    where: {
      status: 'PUBLISHED',
      assignments: { some: { teamId: { in: teamIds } } },
      id: { notIn: Array.from(completedIds) },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      _count: { select: { questions: true } },
    },
  })

  // Aggregate stats
  const totalCompleted = completedIds.size
  const avgScore =
    recentAttempts.length > 0
      ? Math.round(
          recentAttempts.reduce((sum, a) => sum + (a.score ?? 0), 0) /
            recentAttempts.length
        )
      : 0

  const iqScore = athlete.iqScore
  const streak = athlete.learningStreak
  const readinessStatus: ReadinessStatus =
    iqScore?.readinessStatus ?? 'INSUFFICIENT_DATA'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {getGreeting()}, {athlete.firstName}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <ReadinessBadge status={readinessStatus} size="lg" />
      </div>

      {/* 4 stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatsCard
          title="Sports IQ"
          value={iqScore?.overallScore ?? 0}
          subtitle={getReadinessLabel(readinessStatus)}
          accent
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          }
        />
        <StatsCard
          title="Modules Completed"
          value={totalCompleted}
          subtitle="total finished"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
          }
        />
        <StatsCard
          title="Current Streak"
          value={streak?.currentStreak ?? 0}
          subtitle={`${streak?.longestStreak ?? 0} day best`}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          }
        />
        <StatsCard
          title="Avg Score"
          value={avgScore > 0 ? `${avgScore}%` : '—'}
          subtitle="last 5 quizzes"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          }
        />
      </div>

      {/* Center: IQ Ring + readiness */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* IQ Ring card */}
        <Card className="lg:col-span-1 flex flex-col items-center justify-center py-10">
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <IQScoreRing
              score={iqScore?.overallScore ?? 0}
              size="xl"
              showLabel
            />
            <div className="text-center space-y-1">
              <ReadinessBadge status={readinessStatus} size="md" />
              {iqScore && (
                <p className="text-xs text-gray-500 mt-2">
                  Completion: {Math.round(iqScore.completionPct)}% · Consistency:{' '}
                  {iqScore.consistencyScore}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {recentAttempts.length === 0 ? (
              <div className="px-6 pb-6 text-center text-gray-500 text-sm py-8">
                No completed modules yet. Start a module to see your activity here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-charcoal-800/50">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Module
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Score
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Result
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-800/30">
                    {recentAttempts.map((attempt) => {
                      const passed =
                        (attempt.score ?? 0) >= attempt.module.passingScore
                      return (
                        <tr
                          key={attempt.id}
                          className="hover:bg-charcoal-800/20 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <Link
                              href={`/athlete/modules/${attempt.module.id}`}
                              className="text-white hover:text-volt-400 transition-colors font-medium line-clamp-1"
                            >
                              {attempt.module.title}
                            </Link>
                          </td>
                          <td className="px-4 py-4 text-gray-400 whitespace-nowrap">
                            {formatDate(attempt.completedAt)}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`font-semibold ${
                                passed ? 'text-green-400' : 'text-red-400'
                              }`}
                            >
                              {formatScore(attempt.score)}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <Badge variant={passed ? 'success' : 'destructive'}>
                              {passed ? 'Pass' : 'Fail'}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming modules */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-base">Upcoming Modules</CardTitle>
          <Link href="/athlete/modules">
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0 pb-2">
          {upcomingModules.length === 0 ? (
            <div className="px-6 pb-6 text-center text-gray-500 text-sm py-8">
              You&apos;re all caught up! No pending modules assigned.
            </div>
          ) : (
            <ul className="divide-y divide-charcoal-800/30">
              {upcomingModules.map((mod) => (
                <li
                  key={mod.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-charcoal-800/20 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-volt-400/10 flex items-center justify-center">
                      <svg
                        className="h-4 w-4 text-volt-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {mod.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {mod._count.questions} questions · {mod.estimatedMinutes} min
                        {mod.position && (
                          <> · <span className="text-volt-400">{positionLabel(mod.position)}</span></>
                        )}
                      </p>
                    </div>
                  </div>
                  <Link href={`/athlete/modules/${mod.id}`}>
                    <Button variant="outline" size="sm">
                      Start
                    </Button>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
