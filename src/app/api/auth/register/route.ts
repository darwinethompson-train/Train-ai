import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['ATHLETE', 'COACH']),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { name, email, password, role } = parsed.data

    // Check if user exists
    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const [firstName, ...rest] = name.split(' ')
    const lastName = rest.join(' ') || ''

    // Create user with profile
    const user = await db.user.create({
      data: {
        name,
        email,
        hashedPassword,
        role,
        ...(role === 'ATHLETE'
          ? {
              athleteProfile: {
                create: {
                  firstName,
                  lastName,
                },
              },
            }
          : {
              coachProfile: {
                create: {
                  firstName,
                  lastName,
                },
              },
            }),
      },
    })

    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 })
  } catch (error) {
    console.error('[REGISTER]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
