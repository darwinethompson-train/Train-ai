'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/avatar'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

const athleteNav: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/athlete/dashboard',
    icon: <GridIcon />,
  },
  {
    label: 'My Modules',
    href: '/athlete/modules',
    icon: <BookIcon />,
  },
  {
    label: 'Sports IQ',
    href: '/athlete/scores',
    icon: <ChartIcon />,
  },
  {
    label: 'Profile',
    href: '/athlete/profile',
    icon: <UserIcon />,
  },
]

const coachNav: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/coach/dashboard',
    icon: <GridIcon />,
  },
  {
    label: 'Athletes',
    href: '/coach/athletes',
    icon: <UsersIcon />,
  },
  {
    label: 'Modules',
    href: '/coach/modules',
    icon: <BookIcon />,
  },
  {
    label: 'Analytics',
    href: '/coach/analytics',
    icon: <ChartIcon />,
  },
  {
    label: 'Organization',
    href: '/org',
    icon: <BuildingIcon />,
  },
]

const adminNav: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin/dashboard',
    icon: <GridIcon />,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const role = session?.user?.role
  const navItems =
    role === 'ATHLETE'
      ? athleteNav
      : role === 'SUPER_ADMIN'
        ? adminNav
        : coachNav

  const userName = session?.user?.name ?? session?.user?.email ?? 'User'
  const userEmail = session?.user?.email ?? ''

  return (
    <aside className="w-60 flex-shrink-0 h-screen flex flex-col bg-charcoal-900/80 border-r border-charcoal-800/50 sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-charcoal-800/50">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo.svg" alt="Train AI Logo" width={32} height={32} className="w-8 h-8" />
          <span className="font-bold text-white text-lg tracking-tight">
            Train <span className="text-gradient">AI</span>
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-volt-400/10 text-volt-400 border-l-2 border-volt-400 pl-[10px]'
                  : 'text-gray-400 hover:text-white hover:bg-charcoal-800/50'
              )}
            >
              <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-charcoal-800/50">
        <div className="flex items-center gap-3 px-2">
          <Avatar alt={userName} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{userName}</p>
            <p className="text-xs text-gray-500 truncate">{userEmail}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-gray-500 hover:text-white transition-colors"
            title="Sign out"
          >
            <LogoutIcon />
          </button>
        </div>
      </div>
    </aside>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <rect x="3" y="9" width="18" height="12" rx="1" />
      <path d="M8 9V5a2 2 0 012-2h4a2 2 0 012 2v4" />
      <line x1="12" y1="12" x2="12" y2="17" />
      <line x1="9" y1="14.5" x2="15" y2="14.5" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}
