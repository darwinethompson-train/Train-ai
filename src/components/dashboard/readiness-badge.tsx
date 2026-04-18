import { cn } from '@/lib/utils'
import { CheckCircle, AlertCircle, XCircle, HelpCircle } from 'lucide-react'

type ReadinessStatus = 'READY' | 'ALMOST_READY' | 'AT_RISK' | 'INSUFFICIENT_DATA'

const config: Record<ReadinessStatus, {
  label: string
  icon: React.ElementType
  className: string
}> = {
  READY: {
    label: 'Ready',
    icon: CheckCircle,
    className: 'status-ready',
  },
  ALMOST_READY: {
    label: 'Almost Ready',
    icon: AlertCircle,
    className: 'status-almost',
  },
  AT_RISK: {
    label: 'At Risk',
    icon: XCircle,
    className: 'status-at-risk',
  },
  INSUFFICIENT_DATA: {
    label: 'Needs Data',
    icon: HelpCircle,
    className: 'bg-charcoal-800/60 text-muted-foreground border border-charcoal-700/50',
  },
}

interface ReadinessBadgeProps {
  status: ReadinessStatus
  className?: string
  showIcon?: boolean
}

export function ReadinessBadge({ status, className, showIcon = true }: ReadinessBadgeProps) {
  const { label, icon: Icon, className: statusClass } = config[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
        statusClass,
        className
      )}
    >
      {showIcon && <Icon className="w-3 h-3" />}
      {label}
    </span>
  )
}
