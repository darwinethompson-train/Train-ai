'use client'

import { cn, calculateIQLevel } from '@/lib/utils'

interface IQScoreRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

const sizeConfig = {
  sm: { ring: 64, stroke: 5, textClass: 'text-lg', labelClass: 'text-[9px]' },
  md: { ring: 96, stroke: 7, textClass: 'text-2xl', labelClass: 'text-[10px]' },
  lg: { ring: 140, stroke: 9, textClass: 'text-4xl', labelClass: 'text-xs' },
}

export function IQScoreRing({ score, size = 'md', showLabel = true, className }: IQScoreRingProps) {
  const { ring, stroke, textClass, labelClass } = sizeConfig[size]
  const { label, color } = calculateIQLevel(score)

  const normalizedScore = Math.min(100, Math.max(0, score))
  const radius = (ring - stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (normalizedScore / 100) * circumference

  // Score color for ring
  const strokeColor =
    score >= 90 ? '#22c55e' :
    score >= 75 ? '#60a5fa' :
    score >= 60 ? '#fbbf24' :
    '#f87171'

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={ring}
        height={ring}
        className="-rotate-90"
      >
        {/* Background ring */}
        <circle
          cx={ring / 2}
          cy={ring / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        {/* Progress ring */}
        <circle
          cx={ring / 2}
          cy={ring / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
          style={{
            filter: `drop-shadow(0 0 6px ${strokeColor}60)`,
          }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-black leading-none', textClass, color)}>
          {Math.round(score)}
        </span>
        {showLabel && (
          <span className={cn('text-muted-foreground font-medium mt-0.5', labelClass)}>
            {label}
          </span>
        )}
      </div>
    </div>
  )
}
