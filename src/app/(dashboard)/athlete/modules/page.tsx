import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { positionLabel, formatScore } from '@/lib/utils'
import type { LearningModule, ModuleAttempt } from '@prisma/client'

type ModuleWithAttempts = LearningModule & {
  _count: { questions: number }
  attempts: Pick<ModuleAttempt, 'id' | 'status' | 'score' | 'completedAt'>[]
}

function ModuleStatusLabel({
  status,
}: {
  status: 'not_started' | 'in_progress' | 'completed'
}) {
  const config = {
    not_started: { label: 'Not Started', variant: 'outline' as const },
    in_progress: { label: 'In Progress', variant: 'warning' as const },
    completed: { label: 'Completed', variant: 'success' as const },
  }
  const c = config[status]
  return <Badge variant={c.variant}>{c.label}</Badge>
}

function getModuleAttemptStatus(
  attempts: Pick<ModuleAttempt, 'status' | 'score' | 'completedAt'>[]
): 'not_started' | 'in_progress' | 'completed' {
  if (attempts.length === 0) return 'not_started'
  const hasCompleted = attempts.some((a) => a.status === 'COMPLETED')
  if (hasCompleted) return 'completed'
  const hasInProgress = attempts.some((a) => a.status === 'IN_PROGRESS')
  if (hasInProgress) return 'in_progress'
  return 'not_started'
}

function getBestScore(
  attempts: Pick<ModuleAttempt, 'status' | 'score'>[]
): number | null {
  const completed = attempts.filter(
    (a) => a.status === 'COMPLETED' && a.score !== null
  )
  if (completed.length === 0) return null
  return Math.max(...completed.map((a) => a.score ?? 0))
}

function ModuleCard({ mod }: { mod: ModuleWithAttempts }) {
  const attemptStatus = getModuleAttemptStatus(mod.attempts)
  const bestScore = getBestScore(mod.attempts)
  const passed =
    bestScore !== null && bestScore >= mod.passingScore

  const ctaLabel =
    attemptStatus === 'not_started'
      ? 'Start'
      : attemptStatus === 'in_progress'
        ? 'Continue'
        : 'Review'

  const ctaVariant: 'volt' | 'outline' | 'ghost' =
    attemptStatus === 'not_started'
      ? 'volt'
      : attemptStatus === 'in_progress'
        ? 'outline'
        : 'ghost'

  return (
    <div className="glass-card p-5 flex flex-col gap-4 hover:border-charcoal-700/70 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            {mod.position && (
              <Badge variant="volt" className="text-xs">
                {positionLabel(mod.position)}
              </Badge>
            )}
            {mod.aiGenerated && (
              <Badge variant="info" className="text-xs">
                AI
              </Badge>
            )}
            <ModuleStatusLabel status={attemptStatus} />
          </div>
          <h3 className="font-semibold text-white text-sm leading-snug">
            {mod.title}
          </h3>
          {mod.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {mod.description}
            </p>
          )}
        </div>
        {bestScore !== null && (
          <div
            className={`flex-shrink-0 text-right ${
              passed ? 'text-green-400' : 'text-red-400'
            }`}
          >
            <p className="text-lg font-bold">{formatScore(bestScore)}</p>
            <p className="text-xs text-gray-500">best score</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>{mod._count.questions} questions</span>
          <span>{mod.estimatedMinutes} min</span>
          <span>Pass: {mod.passingScore}%</span>
        </div>
      </div>

      {attemptStatus === 'in_progress' && (
        <Progress value={50} max={100} color="#facc15" className="h-1.5" />
      )}
      {attemptStatus === 'completed' && bestScore !== null && (
        <Progress
          value={bestScore}
          max={100}
          color={passed ? '#22c55e' : '#f87171'}
          className="h-1.5"
        />
      )}

      <div className="flex items-center justify-between pt-1">
        <span className="text-xs text-gray-500">
          {mod.allowRetake && attemptStatus === 'completed'
            ? 'Retakes allowed'
            : ''}
        </span>
        <Link href={`/athlete/modules/${mod.id}`}>
          <Button variant={ctaVariant} size="sm">
            {ctaLabel}
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default async function AthleteModulesPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const athlete = await db.athleteProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })
  if (!athlete) redirect('/login')

  // Get athlete's active team IDs
  const rosterEntries = await db.rosterEntry.findMany({
    where: { athleteId: athlete.id, isActive: true },
    select: { teamId: true },
  })
  const teamIds = rosterEntries.map((r) => r.teamId)

  // Get all published modules assigned to those teams
  const modules = await db.learningModule.findMany({
    where: {
      status: 'PUBLISHED',
      assignments: { some: { teamId: { in: teamIds } } },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { questions: true } },
      attempts: {
        where: { athleteId: athlete.id },
        select: {
          id: true,
          status: true,
          score: true,
          completedAt: true,
        },
        orderBy: { startedAt: 'desc' },
      },
    },
  })

  const total = modules.length
  const completed = modules.filter((m) =>
    m.attempts.some((a) => a.status === 'COMPLETED')
  ).length
  const inProgress = modules.filter(
    (m) =>
      !m.attempts.some((a) => a.status === 'COMPLETED') &&
      m.attempts.some((a) => a.status === 'IN_PROGRESS')
  ).length
  const notStarted = total - completed - inProgress

  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0

  // Group modules
  const completedModules = modules.filter((m) =>
    m.attempts.some((a) => a.status === 'COMPLETED')
  )
  const inProgressModules = modules.filter(
    (m) =>
      !m.attempts.some((a) => a.status === 'COMPLETED') &&
      m.attempts.some((a) => a.status === 'IN_PROGRESS')
  )
  const notStartedModules = modules.filter(
    (m) => m.attempts.length === 0 || m.attempts.every((a) => a.status === 'ABANDONED')
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">My Modules</h1>
        <p className="text-sm text-gray-400 mt-1">
          Complete your assigned learning modules to improve your Sports IQ.
        </p>
      </div>

      {/* Completion progress */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-white">Overall Completion</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {completed} of {total} modules completed
              </p>
            </div>
            <span className="text-2xl font-bold text-volt-400">
              {completionPct}%
            </span>
          </div>
          <Progress value={completed} max={total || 1} color="#22c55e" className="h-3" />
          <div className="flex gap-6 mt-4 text-xs text-gray-500">
            <span>
              <span className="text-white font-medium">{completed}</span> completed
            </span>
            <span>
              <span className="text-yellow-400 font-medium">{inProgress}</span> in
              progress
            </span>
            <span>
              <span className="text-gray-400 font-medium">{notStarted}</span> not
              started
            </span>
          </div>
        </CardContent>
      </Card>

      {/* In Progress */}
      {inProgressModules.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            In Progress ({inProgressModules.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inProgressModules.map((mod) => (
              <ModuleCard key={mod.id} mod={mod} />
            ))}
          </div>
        </section>
      )}

      {/* Not Started */}
      {notStartedModules.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Not Started ({notStartedModules.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notStartedModules.map((mod) => (
              <ModuleCard key={mod.id} mod={mod} />
            ))}
          </div>
        </section>
      )}

      {/* Completed */}
      {completedModules.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Completed ({completedModules.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completedModules.map((mod) => (
              <ModuleCard key={mod.id} mod={mod} />
            ))}
          </div>
        </section>
      )}

      {total === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg font-medium text-white mb-2">No modules assigned yet</p>
          <p className="text-sm">Your coach hasn&apos;t assigned any modules to your team yet.</p>
        </div>
      )}
    </div>
  )
}
