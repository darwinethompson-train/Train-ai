import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { z } from 'zod'
import { db } from '@/lib/db'

// Start a quiz attempt
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { moduleId } = z.object({ moduleId: z.string() }).parse(body)

    // Get athlete profile
    const athlete = await db.athleteProfile.findUnique({
      where: { userId: session.user.id },
    })
    if (!athlete) return NextResponse.json({ error: 'Athlete profile not found' }, { status: 404 })

    // Get module with questions
    const module = await db.learningModule.findUnique({
      where: { id: moduleId },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            type: true,
            prompt: true,
            imageUrl: true,
            videoUrl: true,
            options: true,
            pointValue: true,
            orderIndex: true,
            timeLimit: true,
          },
        },
      },
    })

    if (!module || module.status !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Module not found or not available' }, { status: 404 })
    }

    // Check max attempts
    if (module.maxAttempts) {
      const attemptCount = await db.moduleAttempt.count({
        where: { moduleId, athleteId: athlete.id },
      })
      if (attemptCount >= module.maxAttempts) {
        return NextResponse.json({ error: 'Maximum attempts reached' }, { status: 400 })
      }
    }

    // Get attempt number
    const prevAttempts = await db.moduleAttempt.count({
      where: { moduleId, athleteId: athlete.id },
    })

    // Create attempt
    const attempt = await db.moduleAttempt.create({
      data: {
        moduleId,
        athleteId: athlete.id,
        status: 'IN_PROGRESS',
        totalPoints: module.questions.reduce((sum, q) => sum + q.pointValue, 0),
        attemptNumber: prevAttempts + 1,
      },
    })

    return NextResponse.json({
      attemptId: attempt.id,
      moduleId: module.id,
      moduleTitle: module.title,
      passingScore: module.passingScore,
      totalPoints: attempt.totalPoints,
      questions: module.questions,
    })
  } catch (error) {
    console.error('[QUIZ_START]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
