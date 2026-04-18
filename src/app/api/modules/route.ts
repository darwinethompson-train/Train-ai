import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { z } from 'zod'
import { db } from '@/lib/db'

const createModuleSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  sport: z.string().default('FOOTBALL'),
  position: z.string().optional(),
  estimatedMinutes: z.number().default(10),
  passingScore: z.number().min(0).max(100).default(70),
  allowRetake: z.boolean().default(true),
  dueDate: z.string().optional(),
  sourceNotes: z.string().optional(),
  aiGenerated: z.boolean().default(false),
  questions: z.array(z.object({
    type: z.string(),
    prompt: z.string(),
    options: z.array(z.object({
      id: z.string(),
      text: z.string(),
      isCorrect: z.boolean(),
    })).optional(),
    correctAnswer: z.string().optional(),
    explanation: z.string().optional(),
    pointValue: z.number().default(10),
    conceptCategory: z.string().optional(),
  })).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const organizationId = searchParams.get('orgId')
    const status = searchParams.get('status')

    const coach = await db.coachProfile.findUnique({
      where: { userId: session.user.id },
    })

    const where: Record<string, unknown> = {}
    if (coach) where.coachId = coach.id
    if (organizationId) where.organizationId = organizationId
    if (status) where.status = status

    const modules = await db.learningModule.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { questions: true, attempts: true } },
      },
    })

    return NextResponse.json(modules)
  } catch (error) {
    console.error('[MODULES_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    if (!['COACH', 'TRAINER', 'ORG_OWNER', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = createModuleSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
    }

    const data = parsed.data

    // Get coach profile + org
    const coach = await db.coachProfile.findUnique({ where: { userId: session.user.id } })
    if (!coach) return NextResponse.json({ error: 'Coach profile not found' }, { status: 404 })

    // Get the first org for this coach
    const orgMember = await db.orgMember.findFirst({
      where: { userId: session.user.id },
      include: { organization: true },
    })

    if (!orgMember) {
      return NextResponse.json({ error: 'No organization found. Please join or create an organization.' }, { status: 400 })
    }

    const module = await db.learningModule.create({
      data: {
        title: data.title,
        description: data.description,
        sport: data.sport as never,
        position: data.position as never,
        estimatedMinutes: data.estimatedMinutes,
        passingScore: data.passingScore,
        allowRetake: data.allowRetake,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        sourceNotes: data.sourceNotes,
        aiGenerated: data.aiGenerated,
        status: 'DRAFT',
        organizationId: orgMember.organizationId,
        coachId: coach.id,
        questions: data.questions
          ? {
              create: data.questions.map((q, i) => ({
                type: q.type as never,
                prompt: q.prompt,
                options: q.options ?? null,
                correctAnswer: q.correctAnswer,
                explanation: q.explanation,
                pointValue: q.pointValue ?? 10,
                orderIndex: i,
                aiGenerated: data.aiGenerated,
              })),
            }
          : undefined,
      },
      include: {
        questions: true,
        _count: { select: { questions: true } },
      },
    })

    return NextResponse.json(module, { status: 201 })
  } catch (error) {
    console.error('[MODULES_POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
