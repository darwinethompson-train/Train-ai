import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string, fmt = 'MMM d, yyyy') {
  return format(new Date(date), fmt)
}

export function formatRelativeTime(date: Date | string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatScore(score: number): string {
  return `${Math.round(score)}%`
}

export function getReadinessColor(status: string): string {
  switch (status) {
    case 'READY':
      return 'text-volt-400'
    case 'ALMOST_READY':
      return 'text-yellow-400'
    case 'AT_RISK':
      return 'text-red-400'
    default:
      return 'text-charcoal-400'
  }
}

export function getReadinessBadgeVariant(status: string) {
  switch (status) {
    case 'READY':
      return 'success'
    case 'ALMOST_READY':
      return 'warning'
    case 'AT_RISK':
      return 'destructive'
    default:
      return 'secondary'
  }
}

export function getScoreColor(score: number): string {
  if (score >= 90) return 'text-volt-400'
  if (score >= 75) return 'text-blue-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

export function getScoreGrade(score: number): string {
  if (score >= 95) return 'A+'
  if (score >= 90) return 'A'
  if (score >= 87) return 'B+'
  if (score >= 83) return 'B'
  if (score >= 80) return 'B-'
  if (score >= 77) return 'C+'
  if (score >= 73) return 'C'
  if (score >= 70) return 'C-'
  if (score >= 60) return 'D'
  return 'F'
}

export function formatPosition(position: string): string {
  const map: Record<string, string> = {
    QUARTERBACK: 'QB',
    RUNNING_BACK: 'RB',
    WIDE_RECEIVER: 'WR',
    TIGHT_END: 'TE',
    OFFENSIVE_LINEMAN: 'OL',
    DEFENSIVE_LINEMAN: 'DL',
    LINEBACKER: 'LB',
    DEFENSIVE_BACK: 'DB',
    SAFETY: 'S',
    CORNERBACK: 'CB',
    KICKER: 'K',
    PUNTER: 'P',
    POINT_GUARD: 'PG',
    SHOOTING_GUARD: 'SG',
    SMALL_FORWARD: 'SF',
    POWER_FORWARD: 'PF',
    CENTER: 'C',
  }
  return map[position] ?? position.replace(/_/g, ' ')
}

export function formatHeight(inches: number): string {
  const feet = Math.floor(inches / 12)
  const remaining = inches % 12
  return `${feet}'${remaining}"`
}

export function calculateIQLevel(score: number): {
  label: string
  color: string
  description: string
} {
  if (score >= 90) return { label: 'Elite', color: 'text-volt-400', description: 'Top 1% understanding' }
  if (score >= 80) return { label: 'Advanced', color: 'text-blue-400', description: 'Above average comprehension' }
  if (score >= 70) return { label: 'Developing', color: 'text-yellow-400', description: 'Building foundations' }
  if (score >= 60) return { label: 'Emerging', color: 'text-orange-400', description: 'Early learner' }
  return { label: 'Beginner', color: 'text-red-400', description: 'Needs foundational work' }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}
