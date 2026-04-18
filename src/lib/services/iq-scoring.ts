// ============================================================
// TRAIN AI - Sports IQ Scoring Engine
// Calculates athlete readiness scores based on:
// - Module completion rates
// - Quiz performance scores
// - Consistency over time
// - Recent trend (improving / declining)
// - Concept-level mastery
// ============================================================

import { db } from '@/lib/db'
import type { ReadinessStatus } from '@prisma/client'

interface IQCalculationResult {
  overallScore: number
  completionPct: number
  consistencyScore: number
  recentTrend: number
  readinessStatus: ReadinessStatus
}

/**
 * Recalculate a single athlete's Sports IQ score.
 * Called after each quiz submission and can be triggered manually.
 */
export async function recalculateAthleteIQ(athleteId: string): Promise<IQCalculationResult> {
  // Get all completed attempts for this athlete
  const attempts = await db.moduleAttempt.findMany({
    where: { athleteId, status: 'COMPLETED' },
    orderBy: { completedAt: 'asc' },
    include: {
      module: {
        select: { sport: true, position: true },
      },
    },
  })

  if (attempts.length === 0) {
    const result: IQCalculationResult = {
      overallScore: 0,
      completionPct: 0,
      consistencyScore: 0,
      recentTrend: 0,
      readinessStatus: 'INSUFFICIENT_DATA',
    }
    await upsertIQScore(athleteId, result)
    return result
  }

  // 1. OVERALL SCORE — weighted average of all attempt scores
  const scores = attempts.map((a) => a.score ?? 0)
  const overallScore = scores.reduce((sum, s) => sum + s, 0) / scores.length

  // 2. COMPLETION PCT — assigned modules completed vs total assigned
  const assignedCount = await db.moduleAssignment.count({
    where: {
      OR: [
        // Team-based
        {
          team: {
            rosterEntries: { some: { athleteId } },
          },
        },
        // Direct assignment
        { athleteId },
      ],
    },
  })

  const completedCount = await db.moduleAttempt.count({
    where: { athleteId, status: 'COMPLETED' },
  })

  const completionPct = assignedCount > 0
    ? Math.min(100, (completedCount / assignedCount) * 100)
    : completedCount > 0 ? 100 : 0

  // 3. CONSISTENCY SCORE — standard deviation of scores (lower SD = more consistent)
  // 100 = perfectly consistent, 0 = wildly inconsistent
  const consistencyScore = calculateConsistency(scores)

  // 4. RECENT TREND — slope of last 5 attempts
  const recentAttempts = attempts.slice(-5)
  const recentTrend = calculateTrend(recentAttempts.map((a) => a.score ?? 0))

  // 5. READINESS STATUS
  const readinessStatus = determineReadinessStatus({
    overallScore,
    completionPct,
    consistencyScore,
    recentTrend,
    totalAttempts: attempts.length,
  })

  const result: IQCalculationResult = {
    overallScore: Math.round(overallScore * 10) / 10,
    completionPct: Math.round(completionPct * 10) / 10,
    consistencyScore: Math.round(consistencyScore * 10) / 10,
    recentTrend: Math.round(recentTrend * 10) / 10,
    readinessStatus,
  }

  await upsertIQScore(athleteId, result)

  return result
}

/**
 * Calculate consistency score from a list of scores.
 * Returns 0–100 where 100 = perfectly consistent.
 */
function calculateConsistency(scores: number[]): number {
  if (scores.length < 2) return scores.length === 1 ? 75 : 0

  const mean = scores.reduce((sum, s) => sum + s, 0) / scores.length
  const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length
  const stdDev = Math.sqrt(variance)

  // Map stdDev to consistency: 0 stdDev = 100, 50 stdDev = 0
  const consistency = Math.max(0, 100 - stdDev * 2)
  return Math.min(100, consistency)
}

/**
 * Calculate recent trend from last N scores.
 * Positive = improving, Negative = declining.
 * Returns delta as percentage points.
 */
function calculateTrend(scores: number[]): number {
  if (scores.length < 2) return 0

  // Simple linear regression slope
  const n = scores.length
  const indices = scores.map((_, i) => i)
  const sumX = indices.reduce((a, b) => a + b, 0)
  const sumY = scores.reduce((a, b) => a + b, 0)
  const sumXY = indices.reduce((sum, x, i) => sum + x * scores[i], 0)
  const sumX2 = indices.reduce((sum, x) => sum + x * x, 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)

  // Return as approximate change over the window
  return slope * (n - 1)
}

/**
 * Determine readiness status from component scores.
 */
function determineReadinessStatus(params: {
  overallScore: number
  completionPct: number
  consistencyScore: number
  recentTrend: number
  totalAttempts: number
}): ReadinessStatus {
  const { overallScore, completionPct, consistencyScore, recentTrend, totalAttempts } = params

  if (totalAttempts < 2) return 'INSUFFICIENT_DATA'

  // READY: High scores + high completion + consistent + not declining
  if (
    overallScore >= 78 &&
    completionPct >= 70 &&
    consistencyScore >= 65 &&
    recentTrend >= -5
  ) {
    return 'READY'
  }

  // AT_RISK: Low scores + low completion OR declining trend
  if (
    overallScore < 62 ||
    completionPct < 40 ||
    (recentTrend < -15 && totalAttempts >= 5)
  ) {
    return 'AT_RISK'
  }

  return 'ALMOST_READY'
}

/**
 * Upsert the IQ score record for an athlete.
 */
async function upsertIQScore(athleteId: string, result: IQCalculationResult) {
  await db.sportsIQScore.upsert({
    where: {
      // Use the most recent overall score (no conceptId)
      id: (
        await db.sportsIQScore.findFirst({
          where: { athleteId, conceptId: null },
          orderBy: { calculatedAt: 'desc' },
          select: { id: true },
        })
      )?.id ?? 'new',
    },
    create: {
      athleteId,
      overallScore: result.overallScore,
      completionPct: result.completionPct,
      consistencyScore: result.consistencyScore,
      recentTrend: result.recentTrend,
      readinessStatus: result.readinessStatus,
      calculatedAt: new Date(),
    },
    update: {
      overallScore: result.overallScore,
      completionPct: result.completionPct,
      consistencyScore: result.consistencyScore,
      recentTrend: result.recentTrend,
      readinessStatus: result.readinessStatus,
      calculatedAt: new Date(),
    },
  })
}

/**
 * Recalculate IQ scores for all athletes in an organization.
 * Used for batch recalculation on demand.
 */
export async function recalculateOrgIQScores(organizationId: string): Promise<void> {
  const athletes = await db.athleteProfile.findMany({
    where: {
      rosterEntries: {
        some: {
          team: { organizationId },
          isActive: true,
        },
      },
    },
    select: { id: true },
  })

  await Promise.allSettled(
    athletes.map((a) => recalculateAthleteIQ(a.id))
  )
}
