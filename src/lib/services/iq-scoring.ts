import { db } from '@/lib/db'
import { ReadinessStatus } from '@prisma/client'

export async function recalculateAthleteIQ(athleteId: string): Promise<void> {
  // Fetch all completed attempts
  const attempts = await db.moduleAttempt.findMany({
    where: { athleteId, status: 'COMPLETED' },
    include: {
      module: { select: { title: true } },
      responses: {
        include: {
          question: { select: { prompt: true, pointValue: true } },
        },
      },
    },
    orderBy: { completedAt: 'desc' },
  })

  if (attempts.length === 0) {
    await db.sportsIQScore.upsert({
      where: { athleteId },
      create: {
        athleteId,
        overallScore: 0,
        completionPct: 0,
        consistencyScore: 0,
        recentTrend: 0,
        readinessStatus: ReadinessStatus.INSUFFICIENT_DATA,
      },
      update: {
        overallScore: 0,
        completionPct: 0,
        consistencyScore: 0,
        recentTrend: 0,
        readinessStatus: ReadinessStatus.INSUFFICIENT_DATA,
        lastCalculated: new Date(),
      },
    })
    return
  }

  const scores = attempts.map((a) => a.score ?? 0)
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)

  // Completion percentage (attempted / assigned — simplified to 100% if any attempts)
  const completionPct = Math.min(100, attempts.length * 20)

  // Consistency: stddev-based, higher = more consistent
  const mean = avgScore
  const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length
  const stddev = Math.sqrt(variance)
  const consistencyScore = Math.max(0, Math.round(100 - stddev))

  // Recent trend: compare last 3 vs previous 3
  let recentTrend = 0
  if (scores.length >= 6) {
    const recent = scores.slice(0, 3).reduce((a, b) => a + b, 0) / 3
    const older = scores.slice(3, 6).reduce((a, b) => a + b, 0) / 3
    recentTrend = parseFloat((recent - older).toFixed(1))
  } else if (scores.length >= 2) {
    recentTrend = parseFloat((scores[0] - scores[scores.length - 1]).toFixed(1))
  }

  // Determine readiness status
  let readinessStatus: ReadinessStatus
  if (attempts.length < 3) {
    readinessStatus = ReadinessStatus.INSUFFICIENT_DATA
  } else if (avgScore >= 80) {
    readinessStatus = ReadinessStatus.READY
  } else if (avgScore >= 65) {
    readinessStatus = ReadinessStatus.ALMOST_READY
  } else {
    readinessStatus = ReadinessStatus.AT_RISK
  }

  await db.sportsIQScore.upsert({
    where: { athleteId },
    create: {
      athleteId,
      overallScore: avgScore,
      completionPct,
      consistencyScore,
      recentTrend,
      readinessStatus,
    },
    update: {
      overallScore: avgScore,
      completionPct,
      consistencyScore,
      recentTrend,
      readinessStatus,
      lastCalculated: new Date(),
    },
  })

  // Update streak
  await db.learningStreak.upsert({
    where: { athleteId },
    create: {
      athleteId,
      currentStreak: 1,
      longestStreak: 1,
      totalSessions: attempts.length,
      totalMinutes: attempts.reduce((sum, a) => sum + Math.round((a.timeSeconds ?? 0) / 60), 0),
      lastActivityAt: new Date(),
    },
    update: {
      totalSessions: attempts.length,
      totalMinutes: attempts.reduce((sum, a) => sum + Math.round((a.timeSeconds ?? 0) / 60), 0),
      lastActivityAt: new Date(),
    },
  })
}

export function calculateIQFromScores(scores: number[]): {
  overallScore: number
  readinessStatus: ReadinessStatus
} {
  if (scores.length === 0) {
    return { overallScore: 0, readinessStatus: ReadinessStatus.INSUFFICIENT_DATA }
  }

  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)

  let readinessStatus: ReadinessStatus
  if (scores.length < 3) {
    readinessStatus = ReadinessStatus.INSUFFICIENT_DATA
  } else if (avg >= 80) {
    readinessStatus = ReadinessStatus.READY
  } else if (avg >= 65) {
    readinessStatus = ReadinessStatus.ALMOST_READY
  } else {
    readinessStatus = ReadinessStatus.AT_RISK
  }

  return { overallScore: avg, readinessStatus }
}
