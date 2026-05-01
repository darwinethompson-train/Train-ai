import { cn, getIQColor, getIQLabel } from '@/lib/utils'

interface IQScoreRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showLabel?: boolean
  className?: string
}

const sizeConfig = {
  sm: { container: 'w-16 h-16', r: 24, strokeWidth: 4, fontSize: 'text-sm', labelSize: 'text-xs' },
  md: { container: 'w-24 h-24', r: 36, strokeWidth: 5, fontSize: 'text-xl', labelSize: 'text-xs' },
  lg: { container: 'w-36 h-36', r: 56, strokeWidth: 6, fontSize: 'text-3xl', labelSize: 'text-xs' },
  xl: { container: 'w-48 h-48', r: 76, strokeWidth: 8, fontSize: 'text-4xl', labelSize: 'text-sm' },
}

export function IQScoreRing({ score, size = 'md', showLabel = false, className }: IQScoreRingProps) {
  const config = sizeConfig[size]
  const { r, strokeWidth } = config
  const viewSize = (r + strokeWidth) * 2 + 4
  const center = viewSize / 2
  const circumference = 2 * Math.PI * r
  const safeScore = Math.min(100, Math.max(0, score))
  const offset = circumference - (safeScore / 100) * circumference
  const color = getIQColor(score)
  const label = getIQLabel(score)

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div className={cn('relative', config.container)}>
        <svg
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          className="w-full h-full -rotate-90"
        >
          {/* Background ring */}
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {/* Score ring */}
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold text-white', config.fontSize)}>{score}</span>
          <span className="text-xs text-gray-500">IQ</span>
        </div>
      </div>
      {showLabel && (
        <span className={cn('font-semibold', config.labelSize)} style={{ color }}>
          {label}
        </span>
      )}
    </div>
  )
}
