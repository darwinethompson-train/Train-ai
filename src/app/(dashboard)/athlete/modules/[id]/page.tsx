import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { IQScoreRing } from '@/components/dashboard/iq-score-ring'
import { positionLabel, formatDate, formatScore, cn } from '@/lib/utils'
import type { QuestionType } from '@prisma/client'

interface PageProps {
  params: Promise<{ id: string }>
}

function QuestionTypeLabel({ type }: { type: QuestionType }) {
  const labels: Record<QuestionType, string> = {
    MULTIPLE_CHOICE: 'Multiple Choice',
    TRUE_FALSE: 'True / False',
    SHORT_ANSWER: 'Short Answer',
  }
  return <span className="text-gray-400">{labels[type]}</span>
}

export default async function ModuleDetailPage({ params }: PageProps) {
  const { id } = await params

  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const athlete = await db.athleteProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })
  if (!athlete) redirect('/login')

  const module = await db.learningModule.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { orderIndex: 'asc' },
        select: {
          id: true,
          type: true,
          prompt: true,
          options: true,
          correctAnswer: true,
          explanation: true,
          pointValue: true,
          orderIndex: true,
        },
      },
      _count: { select: { questions: true } },
    },
  })

  if (!module || module.status !== 'PUBLISHED') notFound()

  // Get the latest completed attempt, and any in-progress attempt
  const latestAttempt = await db.moduleAttempt.findFirst({
    where: { moduleId: id, athleteId: athlete.id, status: 'COMPLETED' },
    orderBy: { completedAt: 'desc' },
    include: {
      responses: {
        include: {
          question: {
            select: {
              id: true,
              prompt: true,
              type: true,
              options: true,
              correctAnswer: true,
              explanation: true,
              orderIndex: true,
            },
          },
        },
        orderBy: { question: { orderIndex: 'asc' } },
      },
    },
  })

  const inProgressAttempt = await db.moduleAttempt.findFirst({
    where: { moduleId: id, athleteId: athlete.id, status: 'IN_PROGRESS' },
    orderBy: { startedAt: 'desc' },
    select: { id: true },
  })

  // ── RESULTS VIEW ────────────────────────────────────────────────────────────
  if (latestAttempt) {
    const score = latestAttempt.score ?? 0
    const passed = score >= module.passingScore
    const correct = latestAttempt.responses.filter((r) => r.isCorrect).length
    const total = latestAttempt.responses.length
    const timeSecs = latestAttempt.timeSeconds ?? 0
    const timeLabel =
      timeSecs > 0
        ? timeSecs < 60
          ? `${timeSecs}s`
          : `${Math.floor(timeSecs / 60)}m ${timeSecs % 60}s`
        : '—'

    return (
      <div className="space-y-8 max-w-3xl mx-auto">
        {/* Back nav */}
        <div className="flex items-center gap-3">
          <Link href="/athlete/modules">
            <Button variant="ghost" size="sm">
              ← Back to Modules
            </Button>
          </Link>
        </div>

        {/* Results hero */}
        <Card>
          <CardContent className="pt-8 pb-8">
            <div className="flex flex-col items-center gap-4 text-center">
              <IQScoreRing score={score} size="xl" showLabel />
              <div className="space-y-1">
                <Badge variant={passed ? 'success' : 'destructive'} className="text-sm px-4 py-1">
                  {passed ? 'Passed' : 'Failed'}
                </Badge>
                <p className="text-gray-400 text-sm mt-2">
                  {module.title}
                </p>
              </div>
              <div className="flex items-center gap-8 text-center mt-2">
                <div>
                  <p className="text-2xl font-bold text-white">{correct}/{total}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Correct</p>
                </div>
                <div className="h-10 w-px bg-charcoal-800/50" />
                <div>
                  <p className="text-2xl font-bold text-white">{module.passingScore}%</p>
                  <p className="text-xs text-gray-500 mt-0.5">Passing Score</p>
                </div>
                <div className="h-10 w-px bg-charcoal-800/50" />
                <div>
                  <p className="text-2xl font-bold text-white">{timeLabel}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Time Taken</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Score progress bar */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white">Your Score</span>
              <span className={cn('text-sm font-bold', passed ? 'text-green-400' : 'text-red-400')}>
                {score}%
              </span>
            </div>
            <Progress value={score} max={100} color={passed ? '#22c55e' : '#f87171'} />
            <div className="flex items-center gap-1 mt-2">
              <div
                className="h-2.5 rounded-full bg-charcoal-600/50 absolute"
                style={{ width: `${module.passingScore}%` }}
              />
              <p className="text-xs text-gray-500">
                Passing threshold: {module.passingScore}% — completed{' '}
                {formatDate(latestAttempt.completedAt)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Question breakdown */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Question Breakdown
          </h2>
          {latestAttempt.responses.map((response, idx) => {
            const q = response.question
            const options =
              q.options && typeof q.options === 'object' && !Array.isArray(q.options)
                ? (q.options as Record<string, string>)
                : null

            return (
              <Card key={response.id}>
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-start gap-3">
                    {/* Number + icon */}
                    <div
                      className={cn(
                        'flex-shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold',
                        response.isCorrect
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      )}
                    >
                      {response.isCorrect ? '✓' : '✗'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-500">Q{idx + 1}</span>
                        <span className="text-xs text-gray-600">·</span>
                        <QuestionTypeLabel type={q.type} />
                      </div>
                      <p className="text-sm text-white font-medium leading-snug">
                        {q.prompt}
                      </p>

                      {/* Options with highlight */}
                      {options && q.type === 'MULTIPLE_CHOICE' && (
                        <div className="grid grid-cols-1 gap-1.5 mt-3">
                          {Object.entries(options).map(([key, val]) => {
                            const isCorrect = key === q.correctAnswer
                            const isSelected = key === response.answer
                            const isWrong = isSelected && !isCorrect
                            return (
                              <div
                                key={key}
                                className={cn(
                                  'flex items-center gap-2 px-3 py-2 rounded-lg text-xs border',
                                  isCorrect
                                    ? 'bg-green-500/10 border-green-500/30 text-green-300'
                                    : isWrong
                                      ? 'bg-red-500/10 border-red-500/30 text-red-300'
                                      : 'bg-charcoal-800/30 border-charcoal-700/30 text-gray-500'
                                )}
                              >
                                <span className="font-bold">{key}.</span> {val}
                                {isCorrect && (
                                  <span className="ml-auto text-green-400 text-xs font-semibold">
                                    Correct
                                  </span>
                                )}
                                {isWrong && (
                                  <span className="ml-auto text-red-400 text-xs font-semibold">
                                    Your answer
                                  </span>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {/* True/False */}
                      {q.type === 'TRUE_FALSE' && (
                        <div className="flex gap-2 mt-3">
                          {['True', 'False'].map((opt) => {
                            const isCorrect = opt === q.correctAnswer
                            const isSelected = opt === response.answer
                            const isWrong = isSelected && !isCorrect
                            return (
                              <div
                                key={opt}
                                className={cn(
                                  'px-4 py-1.5 rounded-lg text-xs border font-medium',
                                  isCorrect
                                    ? 'bg-green-500/10 border-green-500/30 text-green-300'
                                    : isWrong
                                      ? 'bg-red-500/10 border-red-500/30 text-red-300'
                                      : 'bg-charcoal-800/30 border-charcoal-700/30 text-gray-500'
                                )}
                              >
                                {opt}
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {/* Your answer summary (non-MC/TF) */}
                      {q.type === 'SHORT_ANSWER' && (
                        <div className="mt-2 text-xs">
                          <span className="text-gray-500">Your answer: </span>
                          <span className={response.isCorrect ? 'text-green-400' : 'text-red-400'}>
                            {response.answer}
                          </span>
                          {!response.isCorrect && (
                            <>
                              <span className="text-gray-500"> · Correct: </span>
                              <span className="text-green-400">{q.correctAnswer}</span>
                            </>
                          )}
                        </div>
                      )}

                      {/* Explanation */}
                      {q.explanation && (
                        <div className="mt-3 px-3 py-2 rounded-lg bg-charcoal-800/40 border border-charcoal-700/30">
                          <p className="text-xs text-gray-400 leading-relaxed">
                            <span className="text-volt-400 font-semibold">Explanation: </span>
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pb-8">
          <Link href="/athlete/modules">
            <Button variant="outline">Back to Modules</Button>
          </Link>
          {module.allowRetake && (
            <Link href={`/athlete/modules/${id}/quiz`}>
              <Button variant="volt">Retake Quiz</Button>
            </Link>
          )}
        </div>
      </div>
    )
  }

  // ── INTRO VIEW ───────────────────────────────────────────────────────────────
  const quizHref = inProgressAttempt
    ? `/athlete/modules/${id}/quiz?attemptId=${inProgressAttempt.id}`
    : `/athlete/modules/${id}/quiz`

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Back nav */}
      <div className="flex items-center gap-3">
        <Link href="/athlete/modules">
          <Button variant="ghost" size="sm">
            ← Back to Modules
          </Button>
        </Link>
      </div>

      {/* Module intro card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {module.position && (
              <Badge variant="volt">{positionLabel(module.position)}</Badge>
            )}
            {module.aiGenerated && <Badge variant="info">AI Generated</Badge>}
            <Badge variant="outline">{module.status}</Badge>
          </div>
          <CardTitle className="text-xl leading-snug">{module.title}</CardTitle>
          {module.description && (
            <CardDescription className="mt-2 text-sm leading-relaxed">
              {module.description}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 rounded-lg bg-charcoal-800/30 border border-charcoal-700/30">
              <p className="text-2xl font-bold text-white">{module._count.questions}</p>
              <p className="text-xs text-gray-500 mt-0.5">Questions</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-charcoal-800/30 border border-charcoal-700/30">
              <p className="text-2xl font-bold text-white">{module.estimatedMinutes}m</p>
              <p className="text-xs text-gray-500 mt-0.5">Est. Time</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-charcoal-800/30 border border-charcoal-700/30">
              <p className="text-2xl font-bold text-volt-400">{module.passingScore}%</p>
              <p className="text-xs text-gray-500 mt-0.5">To Pass</p>
            </div>
          </div>

          {/* Module questions preview */}
          {module.questions.length > 0 && (
            <div className="space-y-2 mb-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Topics Covered
              </p>
              <div className="space-y-1.5">
                {module.questions.slice(0, 4).map((q, idx) => (
                  <div
                    key={q.id}
                    className="flex items-center gap-2 text-sm text-gray-400"
                  >
                    <span className="flex-shrink-0 h-5 w-5 rounded-full bg-charcoal-700/60 flex items-center justify-center text-xs text-gray-500">
                      {idx + 1}
                    </span>
                    <span className="line-clamp-1">{q.prompt}</span>
                  </div>
                ))}
                {module.questions.length > 4 && (
                  <p className="text-xs text-gray-600 pl-7">
                    +{module.questions.length - 4} more questions…
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Retake notice */}
          {!module.allowRetake && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
              <p className="text-xs text-yellow-400">
                This module does not allow retakes. You will only get one attempt.
              </p>
            </div>
          )}

          {inProgressAttempt && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
              <p className="text-xs text-yellow-400">
                You have an in-progress attempt. Continuing will resume from where you left off.
              </p>
            </div>
          )}

          <Link href={quizHref} className="block">
            <Button variant="volt" size="lg" className="w-full text-base font-semibold">
              {inProgressAttempt ? 'Continue Quiz' : 'Start Quiz'}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
