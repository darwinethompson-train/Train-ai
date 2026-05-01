import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/', '/login', '/register', '/api/auth']
const ATHLETE_PREFIX = '/athlete'
const COACH_PREFIX = '/coach'
const ADMIN_PREFIX = '/admin'

export default auth((req: NextRequest & { auth: { user?: { role?: string } } | null }) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  const isPublic = PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(r))
  if (isPublic) return NextResponse.next()

  if (!session?.user) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  const role = session.user.role

  // Redirect to correct dashboard if accessing wrong role area
  if (pathname.startsWith(ATHLETE_PREFIX) && role !== 'ATHLETE') {
    if (role === 'COACH' || role === 'ORG_ADMIN') {
      return NextResponse.redirect(new URL('/coach/dashboard', req.url))
    }
    if (role === 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url))
    }
  }

  if (pathname.startsWith(COACH_PREFIX) && role === 'ATHLETE') {
    return NextResponse.redirect(new URL('/athlete/dashboard', req.url))
  }

  if (pathname.startsWith(ADMIN_PREFIX) && role !== 'SUPER_ADMIN') {
    if (role === 'ATHLETE') {
      return NextResponse.redirect(new URL('/athlete/dashboard', req.url))
    }
    return NextResponse.redirect(new URL('/coach/dashboard', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)'],
}
