import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  trend?: { value: number; label: string }
  accent?: 'volt' | 'blue' | 'orange' | 'red' | 'purple'
  className?: string
}

const accentStyles = {
  volt: {
    icon: 'text-volt-400',
    bg: 'bg-volt-500/10',
    border: 'border-volt-500/20',
    trend: 'text-volt-400',
  },
  blue: {
    icon: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    trend: 'text-blue-400',
  },
  orange: {
    icon: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    trend: 'text-orange-400',
  },
  red: {
    icon: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    trend: 'text-red-400',
  },
  purple: {
    icon: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    trend: 'text-purple-400',
  },
}

export function StatsCard({ title, value, subtitle, icon: Icon, trend, accent = 'volt', className }: StatsCardProps) {
  const styles = accentStyles[accent]

  return (
    <div className={cn('metric-card', className)}>
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-lg border flex items-center justify-center', styles.bg, styles.border)}>
          <Icon className={cn('w-5 h-5', styles.icon)} />
        </div>
        {trend && (
          <div className={cn('text-xs font-semibold flex items-center gap-1', trend.value >= 0 ? 'text-volt-400' : 'text-red-400')}>
            <span>{trend.value >= 0 ? '+' : ''}{trend.value}%</span>
            <span className="text-muted-foreground font-normal">{trend.label}</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-black text-foreground mb-0.5">{value}</div>
      <div className="text-sm font-medium text-foreground/80">{title}</div>
      {subtitle && <div className="text-xs text-muted-foreground mt-0.5">{subtitle}</div>}
    </div>
  )
}
