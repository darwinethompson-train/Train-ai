import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { z } from 'zod'
import { generateQuizQuestions, generateInstallSummary, generateFlashcards, extractConcepts } from '@/lib/ai'
import { db } from '@/lib/db'

const generateSchema = z.object({
  feature: z.enum(['quiz', 'summary', 'flashcards', 'concepts']),
  content: z.string().min(50, 'Please provide at least 50 characters of content'),
  moduleTitle: z.string().optional(),
  sport: z.string().default('FOOTBALL'),
  position: z.string().optional(),
  questionCount: z.number().min(1).max(20).default(8),
  questionTypes: z.array(z.string()).optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
})

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only coaches can generate
    if (!['COACH', 'TRAINER', 'ORG_OWNER', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = generateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
    }

    const data = parsed.data

    let result: unknown
    let promptTokens = 0
    let outputTokens = 0

    switch (data.feature) {
      case 'quiz':
        result = await generateQuizQuestions({
          content: data.content,
          moduleTitle: data.moduleTitle ?? 'Quiz',
          sport: data.sport as never,
          position: data.position as never,
          questionCount: data.questionCount,
          questionTypes: data.questionTypes,
          difficulty: data.difficulty,
        })
        break

      case 'summary':
        result = await generateInstallSummary(data.content, data.sport, data.position)
        break

      case 'flashcards':
        result = await generateFlashcards(data.content, data.questionCount)
        break

      case 'concepts':
        result = await extractConcepts(data.content)
        break

      default:
        return NextResponse.json({ error: 'Invalid feature' }, { status: 400 })
    }

    // Log usage
    await db.aIGenerationLog.create({
      data: {
        userId: session.user.id,
        feature: data.feature,
        model: 'claude-sonnet-4-6',
        promptTokens,
        outputTokens,
        success: true,
        metadata: { sport: data.sport, position: data.position, questionCount: data.questionCount },
      },
    }).catch(() => null)

    return NextResponse.json({ data: result })
  } catch (error) {
    console.error('[AI_GENERATE]', error)
    return NextResponse.json({ error: 'AI generation failed. Please try again.' }, { status: 500 })
  }
}
