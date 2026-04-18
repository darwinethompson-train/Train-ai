'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  Zap,
  LayoutDashboard,
  BookOpen,
  User,
  BarChart3,
  Users,
  Settings,
  LogOut,
  ChevronRight,
  Brain,
  Bell,
  Building2,
  Shield,
  Flame,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  badge?: string
}

const athleteNav: NavItem[] = [
  { href: '/athlete/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/athlete/modules', label: 'My Modules', icon: BookOpen },
  { href: '/athlete/profile', label: 'My Profile', icon: User },
  { href: '/athlete/scores', label: 'Sports IQ', icon: Brain },
]

const coachNav: NavItem[] = [
  { href: '/coach/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/coach/athletes', label: 'Athletes', icon: Users },
  { href: '/coach/modules', label: 'Modules', icon: BookOpen },
  { href: '/coach/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/org', label: 'Organization', icon: Building2 },
]

const adminNav: NavItem[] = [
  { href: '/admin/dashboard', label: 'Admin', icon: Shield },
  { href: '/admin/organizations', label: 'Organizations', icon: Building2 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
]

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
        isActive
          ? 'bg-volt-500/10 text-volt-400 border-l-2 border-volt-500 pl-[10px]'
          : 'text-muted-foreground hover:text-foreground hover:bg-charcoal-800/60'
      )}
    >
      <item.icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-volt-400' : '')} />
      <span className="flex-1">{item.label}</span>
      {item.badge && (
        <Badge variant="default" className="text-xs py-0 h-4">
          {item.badge}
        </Badge>
      )}
      {isActive && <ChevronRight className="w-3 h-3 text-volt-500 ml-auto" />}
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role

  const navItems =
    role === 'SUPER_ADMIN'
      ? adminNav
      : role === 'ATHLETE' || role === 'PARENT'
      ? athleteNav
      : coachNav

  const initials = session?.user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '?'

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-charcoal-900/50 border-r border-charcoal-800/50 fixed left-0 top-0 bottom-0 z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-charcoal-800/50">
        <div className="w-8 h-8 bg-volt-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <Zap className="w-5 h-5 text-charcoal-950 fill-current" />
        </div>
        <div>
          <div className="font-black text-sm tracking-tight">Train AI</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {role === 'ATHLETE' ? 'Athlete' : role === 'SUPER_ADMIN' ? 'Admin' : 'Coach'} Portal
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider px-3 mb-2">
          Navigation
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            isActive={pathname === item.href || pathname.startsWith(item.href + '/')}
          />
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-charcoal-800/50 p-3 space-y-1">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-charcoal-800/60 transition-all"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
        <Link
          href="/notifications"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-charcoal-800/60 transition-all"
        >
          <Bell className="w-4 h-4" />
          Notifications
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>

      {/* User info */}
      <div className="border-t border-charcoal-800/50 p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-charcoal-800/30">
          <Avatar className="w-8 h-8">
            <AvatarImage src={session?.user?.image ?? undefined} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold truncate">{session?.user?.name}</div>
            <div className="text-[10px] text-muted-foreground truncate">{session?.user?.email}</div>
          </div>
          {role === 'ATHLETE' && <Flame className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />}
        </div>
      </div>
    </aside>
  )
}
