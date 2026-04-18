import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import Link from 'next/link'
import {
  BookOpen,
  Plus,
  Eye,
  Edit,
  BarChart3,
  Clock,
  Users,
  Zap,
  ChevronRight,
  Archive,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatRelativeTime, formatScore } from '@/lib/utils'

async function getCoachModules(userId: string) {
  const coach = await db.coachProfile.findUnique({
    where: { userId },
    include: {
      modules: {
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { questions: true, attempts: true, assignments: true } },
          attempts: {
            where: { status: 'COMPLETED' },
            select: { score: true },
          },
        },
      },
    },
  })

  return coach
}

export default async function CoachModulesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const coach = await getCoachModules(session.user.id)
  if (!coach) redirect('/coach/dashboard')

  const published = coach.modules.filter((m) => m.status === 'PUBLISHED')
  const drafts = coach.modules.filter((m) => m.status === 'DRAFT')
  const archived = coach.modules.filter((m) => m.status === 'ARCHIVED')

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Learning Modules</h1>
          <p className="text-muted-foreground mt-1">
            {published.length} published · {drafts.length} drafts
          </p>
        </div>
        <Link href="/coach/modules/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> New Module
          </Button>
        </Link>
      </div>

      {/* AI Generate CTA */}
      <div className="bg-gradient-to-r from-volt-500/10 via-volt-500/5 to-transparent border border-volt-500/20 rounded-xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-volt-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
            <Zap className="w-5 h-5 text-volt-400" />
          </div>
          <div>
            <div className="font-bold">Generate with AI</div>
            <p className="text-sm text-muted-foreground mt-0.5">
              Paste coaching notes, film summaries, or install sheets. AI generates a complete quiz in seconds.
            </p>
          </div>
        </div>
        <Link href="/coach/modules/generate">
          <Button variant="volt" className="flex-shrink-0">
            Generate module
          </Button>
        </Link>
      </div>

      {/* Published modules */}
      {published.length > 0 && (
        <section>
          <h2 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-volt-400" />
            Published ({published.length})
          </h2>
          <div className="space-y-3">
            {published.map((mod) => (
              <ModuleRow key={mod.id} mod={mod} />
            ))}
          </div>
        </section>
      )}

      {/* Drafts */}
      {drafts.length > 0 && (
        <section>
          <h2 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-400" />
            Drafts ({drafts.length})
          </h2>
          <div className="space-y-3">
            {drafts.map((mod) => (
              <ModuleRow key={mod.id} mod={mod} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {coach.modules.length === 0 && (
        <div className="text-center py-20">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No modules yet</h3>
          <p className="text-muted-foreground text-sm mb-6">
            Create your first learning module or generate one with AI from your coaching notes.
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/coach/modules/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" /> Create manually
              </Button>
            </Link>
            <Link href="/coach/modules/generate">
              <Button variant="volt">
                <Zap className="w-4 h-4 mr-2" /> Generate with AI
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

function ModuleRow({
  mod,
}: {
  mod: {
    id: string
    title: string
    description: string | null
    status: string
    estimatedMinutes: number
    aiGenerated: boolean
    createdAt: Date
    dueDate: Date | null
    position: string | null
    _count: { questions: number; attempts: number; assignments: number }
    attempts: { score: number | null }[]
  }
}) {
  const avgScore =
    mod.attempts.length > 0
      ? mod.attempts.reduce((s, a) => s + (a.score ?? 0), 0) / mod.attempts.length
      : null

  return (
    <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-xl p-4 flex items-center gap-4 group hover:border-charcoal-700 transition-all">
      {/* Icon */}
      <div
        className={`w-10 h-10 rounded-lg border flex items-center justify-center flex-shrink-0 ${
          mod.status === 'PUBLISHED'
            ? 'bg-volt-500/10 border-volt-500/20'
            : mod.status === 'DRAFT'
            ? 'bg-yellow-500/10 border-yellow-500/20'
            : 'bg-charcoal-800 border-charcoal-700'
        }`}
      >
        {mod.aiGenerated ? (
          <Zap className={`w-4 h-4 ${mod.status === 'PUBLISHED' ? 'text-volt-400' : 'text-yellow-400'}`} />
        ) : (
          <FileText className="w-4 h-4 text-muted-foreground" />
        )}
      </div>

      {/* Title + meta */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-sm">{mod.title}</span>
          {mod.aiGenerated && (
            <Badge variant="info" className="text-[10px] py-0 h-4">AI</Badge>
          )}
          {mod.position && (
            <Badge variant="secondary" className="text-[10px] py-0 h-4">
              {mod.position.replace(/_/g, ' ')}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> {mod.estimatedMinutes} min
          </span>
          <span>{mod._count.questions} questions</span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" /> {mod._count.attempts} attempts
          </span>
          {avgScore !== null && (
            <span className="text-volt-400 font-semibold">Avg: {formatScore(avgScore)}</span>
          )}
          <span className="hidden sm:inline">Created {formatDate(mod.createdAt)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <Link href={`/coach/modules/${mod.id}/analytics`}>
          <Button variant="ghost" size="icon" className="w-8 h-8">
            <BarChart3 className="w-3.5 h-3.5" />
          </Button>
        </Link>
        <Link href={`/coach/modules/${mod.id}/edit`}>
          <Button variant="ghost" size="icon" className="w-8 h-8">
            <Edit className="w-3.5 h-3.5" />
          </Button>
        </Link>
        <Link href={`/coach/modules/${mod.id}`}>
          <Button variant="ghost" size="icon" className="w-8 h-8">
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  )
}
