import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { firstName, lastName, email, password, role } = body as {
      firstName: string
      lastName: string
      email: string
      password: string
      role: 'ATHLETE' | 'COACH'
    }

    if (!firstName || !lastName || !email || !password || !role) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 }
      )
    }

    // Check for duplicate email
    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const name = `${firstName} ${lastName}`

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    })

    // Create the matching profile record
    if (role === 'ATHLETE') {
      await db.athleteProfile.create({
        data: {
          userId: user.id,
          firstName,
          lastName,
        },
      })
    } else if (role === 'COACH') {
      await db.coachProfile.create({
        data: {
          userId: user.id,
          firstName,
          lastName,
        },
      })
    }

    return NextResponse.json({ success: true, userId: user.id }, { status: 201 })
  } catch (err) {
    console.error('[register] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
