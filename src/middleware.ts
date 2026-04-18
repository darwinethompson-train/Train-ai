import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that don't require auth
const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/pricing', '/about']
const publicPrefixes = ['/api/auth', '/_next', '/favicon', '/images', '/fonts']

// Role-based route protection
const roleRoutes: Record<string, string[]> = {
  '/admin': ['SUPER_ADMIN'],
  '/coach': ['SUPER_ADMIN', 'ORG_OWNER', 'COACH', 'TRAINER'],
  '/athlete': ['SUPER_ADMIN', 'ORG_OWNER', 'COACH', 'TRAINER', 'ATHLETE'],
  '/org': ['SUPER_ADMIN', 'ORG_OWNER', 'COACH'],
}

export default auth(async function middleware(req: NextRequest) {
  const { nextUrl } = req
  const session = (req as NextRequest & { auth?: { user?: { role?: string } } }).auth

  const isPublicPrefix = publicPrefixes.some(prefix => nextUrl.pathname.startsWith(prefix))
  const isPublicRoute = publicRoutes.includes(nextUrl.pathname)

  if (isPublicPrefix) return NextResponse.next()

  // Not authenticated
  if (!session?.user) {
    if (!isPublicRoute) {
      const loginUrl = new URL('/login', nextUrl.origin)
      loginUrl.searchParams.set('callbackUrl', nextUrl.pathname)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // Authenticated — check role-based access
  const userRole = session.user.role

  for (const [routePrefix, allowedRoles] of Object.entries(roleRoutes)) {
    if (nextUrl.pathname.startsWith(routePrefix)) {
      if (!allowedRoles.includes(userRole)) {
        // Redirect to their appropriate dashboard
        const dashboardUrl = getDashboardUrl(userRole)
        return NextResponse.redirect(new URL(dashboardUrl, nextUrl.origin))
      }
    }
  }

  // Redirect authenticated users away from auth pages
  if (isPublicRoute && session.user && nextUrl.pathname !== '/') {
    const dashboardUrl = getDashboardUrl(userRole)
    return NextResponse.redirect(new URL(dashboardUrl, nextUrl.origin))
  }

  return NextResponse.next()
})

function getDashboardUrl(role: string): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/admin/dashboard'
    case 'ORG_OWNER':
    case 'COACH':
    case 'TRAINER':
      return '/coach/dashboard'
    case 'ATHLETE':
      return '/athlete/dashboard'
    case 'PARENT':
      return '/athlete/dashboard'
    default:
      return '/athlete/dashboard'
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
