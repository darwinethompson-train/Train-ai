import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { z } from 'zod'
import { db } from '@/lib/db'
import { recalculateAthleteIQ } from '@/lib/services/iq-scoring'

const submitSchema = z.object({
  attemptId: z.string(),
  answers: z.array(z.object({
    questionId: z.string(),
    answer: z.string(),
    timeSpentSec: z.number().default(0),
  })),
  totalTimeSpent: z.number().default(0),
})

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const parsed = submitSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid submission data' }, { status: 400 })
    }

    const { attemptId, answers, totalTimeSpent } = parsed.data

    // Get attempt with module questions
    const attempt = await db.moduleAttempt.findUnique({
      where: { id: attemptId },
      include: {
        module: {
          include: {
            questions: true,
          },
        },
        athlete: true,
      },
    })

    if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })
    if (attempt.athlete.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Score each answer
    let earnedPoints = 0
    let correctCount = 0
    const responses = []

    for (const answer of answers) {
      const question = attempt.module.questions.find((q) => q.id === answer.questionId)
      if (!question) continue

      let isCorrect = false

      if (question.type === 'MULTIPLE_CHOICE' || question.type === 'TRUE_FALSE') {
        // Check against options
        const options = question.options as { id: string; text: string; isCorrect: boolean }[] | null
        if (options) {
          const selectedOption = options.find((o) => o.id === answer.answer || o.text === answer.answer)
          isCorrect = selectedOption?.isCorrect ?? false
        }
      } else if (question.correctAnswer) {
        // String comparison (normalize)
        isCorrect = answer.answer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim()
      }

      const pointsEarned = isCorrect ? question.pointValue : 0
      earnedPoints += pointsEarned
      if (isCorrect) correctCount++

      responses.push({
        attemptId,
        questionId: answer.questionId,
        answer: answer.answer,
        isCorrect,
        pointsEarned,
        timeSpentSec: answer.timeSpentSec,
      })
    }

    // Calculate score percentage
    const totalPoints = attempt.totalPoints || 1
    const score = (earnedPoints / totalPoints) * 100
    const passed = score >= attempt.module.passingScore

    // Save responses + complete attempt
    await db.$transaction([
      db.questionResponse.createMany({ data: responses }),
      db.moduleAttempt.update({
        where: { id: attemptId },
        data: {
          status: 'COMPLETED',
          score,
          earnedPoints,
          timeSpentSec: totalTimeSpent,
          completedAt: new Date(),
        },
      }),
    ])

    // Update streak
    await db.learningStreak.upsert({
      where: { athleteId: attempt.athleteId },
      create: {
        athleteId: attempt.athleteId,
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: new Date(),
        totalSessions: 1,
        totalMinutes: Math.round(totalTimeSpent / 60),
      },
      update: {
        totalSessions: { increment: 1 },
        totalMinutes: { increment: Math.round(totalTimeSpent / 60) },
        lastActiveDate: new Date(),
      },
    })

    // Async IQ recalculation
    recalculateAthleteIQ(attempt.athleteId).catch(console.error)

    return NextResponse.json({
      score,
      earnedPoints,
      totalPoints,
      correctCount,
      totalQuestions: attempt.module.questions.length,
      passed,
      passingScore: attempt.module.passingScore,
    })
  } catch (error) {
    console.error('[QUIZ_SUBMIT]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
