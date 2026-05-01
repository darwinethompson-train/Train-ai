import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: { value: number; label: string }
  icon?: React.ReactNode
  accent?: boolean
  className?: string
}

export function StatsCard({ title, value, subtitle, trend, icon, accent, className }: StatsCardProps) {
  return (
    <div className={cn('metric-card', accent && 'border-volt-400/20 bg-volt-400/5', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</p>
          <p className={cn('text-2xl font-bold mt-1', accent ? 'text-gradient' : 'text-white')}>
            {value}
          </p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          {trend && (
            <p className={cn('text-xs mt-1.5 font-medium', trend.value >= 0 ? 'text-green-400' : 'text-red-400')}>
              {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        {icon && (
          <div className={cn('p-2 rounded-lg', accent ? 'bg-volt-400/10' : 'bg-charcoal-700/50')}>
            <span className={cn('w-5 h-5 block', accent ? 'text-volt-400' : 'text-gray-400')}>
              {icon}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
