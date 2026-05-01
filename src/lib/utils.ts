import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { ReadinessStatus } from '@prisma/client'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | null): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string | null): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function formatScore(score: number | null): string {
  if (score === null || score === undefined) return '—'
  return `${score}%`
}

export function formatPct(value: number): string {
  return `${Math.round(value)}%`
}

export function getReadinessLabel(status: ReadinessStatus): string {
  switch (status) {
    case 'READY':
      return 'Ready'
    case 'ALMOST_READY':
      return 'Almost Ready'
    case 'AT_RISK':
      return 'At Risk'
    case 'INSUFFICIENT_DATA':
      return 'Insufficient Data'
  }
}

export function getReadinessClass(status: ReadinessStatus): string {
  switch (status) {
    case 'READY':
      return 'status-ready'
    case 'ALMOST_READY':
      return 'status-almost'
    case 'AT_RISK':
      return 'status-at-risk'
    case 'INSUFFICIENT_DATA':
      return 'status-insufficient'
  }
}

export function getIQColor(score: number): string {
  if (score >= 80) return '#22c55e'
  if (score >= 65) return '#facc15'
  return '#f87171'
}

export function getIQLabel(score: number): string {
  if (score >= 85) return 'Elite'
  if (score >= 75) return 'Advanced'
  if (score >= 65) return 'Developing'
  if (score >= 50) return 'Beginner'
  return 'Needs Work'
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-500/10 text-green-400'
  if (score >= 60) return 'bg-yellow-500/10 text-yellow-400'
  return 'bg-red-500/10 text-red-400'
}

export function positionLabel(position: string): string {
  const map: Record<string, string> = {
    QUARTERBACK: 'QB',
    RUNNING_BACK: 'RB',
    WIDE_RECEIVER: 'WR',
    TIGHT_END: 'TE',
    OFFENSIVE_LINE: 'OL',
    DEFENSIVE_LINE: 'DL',
    LINEBACKER: 'LB',
    CORNERBACK: 'CB',
    SAFETY: 'S',
    DEFENSIVE_BACK: 'DB',
    KICKER: 'K',
    PUNTER: 'P',
    POINT_GUARD: 'PG',
    SHOOTING_GUARD: 'SG',
    SMALL_FORWARD: 'SF',
    POWER_FORWARD: 'PF',
    CENTER: 'C',
    PITCHER: 'P',
    CATCHER: 'C',
    INFIELDER: 'IF',
    OUTFIELDER: 'OF',
    GOALKEEPER: 'GK',
    DEFENDER: 'DEF',
    MIDFIELDER: 'MID',
    FORWARD: 'FWD',
    ATTACKER: 'ATT',
    OTHER: 'ATH',
  }
  return map[position] ?? position
}

export function getTrendIcon(trend: number): string {
  if (trend > 0) return '↑'
  if (trend < 0) return '↓'
  return '→'
}

export function getTrendColor(trend: number): string {
  if (trend > 0) return 'text-green-400'
  if (trend < 0) return 'text-red-400'
  return 'text-gray-400'
}
