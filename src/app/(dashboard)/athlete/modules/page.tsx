import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import Link from 'next/link'
import { BookOpen, Clock, CheckCircle2, Play, Search, Filter } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { formatRelativeTime, formatScore } from '@/lib/utils'

async function getAthleteModules(userId: string) {
  const athlete = await db.athleteProfile.findUnique({
    where: { userId },
    include: {
      moduleAttempts: {
        orderBy: { startedAt: 'desc' },
        include: {
          module: {
            select: {
              id: true,
              title: true,
              description: true,
              estimatedMinutes: true,
              dueDate: true,
              passingScore: true,
              _count: { select: { questions: true } },
            },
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
                      description: true,
                      estimatedMinutes: true,
                      dueDate: true,
                      passingScore: true,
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

export default async function AthleteModulesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const athlete = await getAthleteModules(session.user.id)
  if (!athlete) redirect('/athlete/dashboard')

  const attemptsByModule = new Map(
    athlete.moduleAttempts.map((a) => [a.moduleId, a])
  )

  const assignedModules = athlete.rosterEntries
    .flatMap((r) => r.team.assignments)
    .map((a) => ({
      ...a.module,
      attempt: attemptsByModule.get(a.module.id),
    }))

  const completed = assignedModules.filter((m) => m.attempt?.status === 'COMPLETED')
  const inProgress = assignedModules.filter((m) => m.attempt?.status === 'IN_PROGRESS')
  const pending = assignedModules.filter((m) => !m.attempt)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">My Modules</h1>
          <p className="text-muted-foreground mt-1">
            {pending.length} pending · {inProgress.length} in progress · {completed.length} completed
          </p>
        </div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending', value: pending.length, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          { label: 'In Progress', value: inProgress.length, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Completed', value: completed.length, color: 'text-volt-400', bg: 'bg-volt-500/10 border-volt-500/20' },
        ].map((item) => (
          <div key={item.label} className={`rounded-xl border p-4 ${item.bg}`}>
            <div className={`text-2xl font-black ${item.color}`}>{item.value}</div>
            <div className="text-sm text-muted-foreground">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Pending modules */}
      {pending.length > 0 && (
        <section>
          <h2 className="font-bold text-base mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-400" />
            Pending
          </h2>
          <div className="space-y-3">
            {pending.map((module) => (
              <ModuleCard key={module.id} module={module} status="pending" />
            ))}
          </div>
        </section>
      )}

      {/* In progress */}
      {inProgress.length > 0 && (
        <section>
          <h2 className="font-bold text-base mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            In Progress
          </h2>
          <div className="space-y-3">
            {inProgress.map((module) => (
              <ModuleCard key={module.id} module={module} status="in_progress" />
            ))}
          </div>
        </section>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <section>
          <h2 className="font-bold text-base mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-volt-400" />
            Completed
          </h2>
          <div className="space-y-3">
            {completed.map((module) => (
              <ModuleCard key={module.id} module={module} status="completed" />
            ))}
          </div>
        </section>
      )}

      {assignedModules.length === 0 && (
        <div className="text-center py-20">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No modules assigned yet</h3>
          <p className="text-muted-foreground text-sm">Your coach will assign learning modules here.</p>
        </div>
      )}
    </div>
  )
}

function ModuleCard({
  module,
  status,
}: {
  module: {
    id: string
    title: string
    description: string | null
    estimatedMinutes: number
    dueDate: Date | null
    passingScore: number
    _count: { questions: number }
    attempt?: {
      score: number | null
      status: string
      completedAt: Date | null
    }
  }
  status: 'pending' | 'in_progress' | 'completed'
}) {
  return (
    <Link href={`/athlete/modules/${module.id}`}>
      <div className="metric-card cursor-pointer hover:border-charcoal-700 group">
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div
            className={`w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
              status === 'completed'
                ? 'bg-volt-500/10 border-volt-500/20'
                : status === 'in_progress'
                ? 'bg-blue-500/10 border-blue-500/20'
                : 'bg-charcoal-800 border-charcoal-700'
            }`}
          >
            {status === 'completed' ? (
              <CheckCircle2 className="w-5 h-5 text-volt-400" />
            ) : (
              <BookOpen
                className={`w-5 h-5 ${status === 'in_progress' ? 'text-blue-400' : 'text-muted-foreground'}`}
              />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-sm truncate">{module.title}</span>
              {module.dueDate && status !== 'completed' && (
                <Badge variant="warning" className="text-xs flex-shrink-0">
                  Due {formatRelativeTime(module.dueDate)}
                </Badge>
              )}
            </div>
            {module.description && (
              <p className="text-xs text-muted-foreground truncate mb-1.5">{module.description}</p>
            )}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {module.estimatedMinutes} min
              </span>
              <span>{module._count.questions} questions</span>
              {module.attempt?.score !== null && module.attempt?.score !== undefined && (
                <span className="text-volt-400 font-semibold">
                  Score: {formatScore(module.attempt.score)}
                </span>
              )}
            </div>
          </div>

          {/* CTA */}
          <div className="flex-shrink-0">
            {status === 'completed' ? (
              <span className="text-xs text-volt-400 font-semibold">
                {module.attempt?.score !== null && module.attempt?.score !== undefined
                  ? formatScore(module.attempt.score)
                  : 'Done'}
              </span>
            ) : (
              <div className="w-8 h-8 bg-volt-500/10 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="w-4 h-4 text-volt-400" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
