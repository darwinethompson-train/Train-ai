import { cn, getReadinessLabel } from '@/lib/utils'
import type { ReadinessStatus } from '@prisma/client'

interface ReadinessBadgeProps {
  status: ReadinessStatus
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const statusConfig: Record<ReadinessStatus, { label: string; className: string; dot: string }> = {
  READY: {
    label: 'Game Ready',
    className: 'bg-green-500/10 text-green-400 border border-green-500/30',
    dot: 'bg-green-400',
  },
  ALMOST_READY: {
    label: 'Almost Ready',
    className: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30',
    dot: 'bg-yellow-400',
  },
  AT_RISK: {
    label: 'At Risk',
    className: 'bg-red-500/10 text-red-400 border border-red-500/30',
    dot: 'bg-red-400',
  },
  INSUFFICIENT_DATA: {
    label: 'Insufficient Data',
    className: 'bg-charcoal-700/50 text-gray-400 border border-charcoal-600/50',
    dot: 'bg-gray-500',
  },
}

export function ReadinessBadge({ status, size = 'md', className }: ReadinessBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'lg' ? 'px-4 py-1.5 text-sm' : 'px-3 py-1 text-xs',
        config.className,
        className
      )}
    >
      <span className={cn('rounded-full animate-pulse', size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2', config.dot)} />
      {config.label}
    </span>
  )
}
