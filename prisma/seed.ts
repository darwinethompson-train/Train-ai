// ============================================================
// TRAIN AI - Database Seed
// Run with: npm run db:seed  (uses `tsx prisma/seed.ts`)
// ============================================================

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ──────────────────────────────────────────────────────────
  // 1. HASH PASSWORD
  // ──────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('password123', 12)

  // ──────────────────────────────────────────────────────────
  // 2. USERS
  // ──────────────────────────────────────────────────────────

  // Super admin
  const adminUser = await db.user.upsert({
    where: { email: 'admin@trainai.app' },
    update: {},
    create: {
      email: 'admin@trainai.app',
      name: 'Train AI Admin',
      hashedPassword,
      role: 'SUPER_ADMIN',
    },
  })

  // Coach
  const coachUser = await db.user.upsert({
    where: { email: 'coach@trainai.app' },
    update: {},
    create: {
      email: 'coach@trainai.app',
      name: 'Marcus Davis',
      hashedPassword,
      role: 'COACH',
    },
  })

  // Athlete 1 — QB
  const qbUser = await db.user.upsert({
    where: { email: 'qb@trainai.app' },
    update: {},
    create: {
      email: 'qb@trainai.app',
      name: 'Jordan Williams',
      hashedPassword,
      role: 'ATHLETE',
    },
  })

  // Athlete 2 — WR
  const wrUser = await db.user.upsert({
    where: { email: 'wr@trainai.app' },
    update: {},
    create: {
      email: 'wr@trainai.app',
      name: 'DeShawn Carter',
      hashedPassword,
      role: 'ATHLETE',
    },
  })

  // Athlete 3 — LB
  const lbUser = await db.user.upsert({
    where: { email: 'lb@trainai.app' },
    update: {},
    create: {
      email: 'lb@trainai.app',
      name: 'Marcus Johnson',
      hashedPassword,
      role: 'ATHLETE',
    },
  })

  console.log('✅ Users created')

  // ──────────────────────────────────────────────────────────
  // 3. PROFILES
  // ──────────────────────────────────────────────────────────

  const coachProfile = await db.coachProfile.upsert({
    where: { userId: coachUser.id },
    update: {},
    create: {
      userId: coachUser.id,
      firstName: 'Marcus',
      lastName: 'Davis',
      title: 'Offensive Coordinator',
    },
  })

  const qbProfile = await db.athleteProfile.upsert({
    where: { userId: qbUser.id },
    update: {},
    create: {
      userId: qbUser.id,
      firstName: 'Jordan',
      lastName: 'Williams',
      primaryPosition: 'QUARTERBACK',
      gradYear: 2025,
      heightInches: 75,
      weightLbs: 210,
    },
  })

  const wrProfile = await db.athleteProfile.upsert({
    where: { userId: wrUser.id },
    update: {},
    create: {
      userId: wrUser.id,
      firstName: 'DeShawn',
      lastName: 'Carter',
      primaryPosition: 'WIDE_RECEIVER',
      gradYear: 2025,
      heightInches: 72,
      weightLbs: 185,
    },
  })

  const lbProfile = await db.athleteProfile.upsert({
    where: { userId: lbUser.id },
    update: {},
    create: {
      userId: lbUser.id,
      firstName: 'Marcus',
      lastName: 'Johnson',
      primaryPosition: 'LINEBACKER',
      gradYear: 2026,
      heightInches: 73,
      weightLbs: 230,
    },
  })

  console.log('✅ Profiles created')

  // ──────────────────────────────────────────────────────────
  // 4. ORGANIZATION
  // ──────────────────────────────────────────────────────────

  const org = await db.organization.upsert({
    where: { slug: 'eastside-eagles' },
    update: {},
    create: {
      name: 'Eastside Eagles',
      slug: 'eastside-eagles',
      sport: 'FOOTBALL',
    },
  })

  console.log('✅ Organization created')

  // ──────────────────────────────────────────────────────────
  // 5. ORG MEMBERS
  // ──────────────────────────────────────────────────────────

  await db.orgMember.upsert({
    where: { userId_organizationId: { userId: coachUser.id, organizationId: org.id } },
    update: {},
    create: {
      userId: coachUser.id,
      organizationId: org.id,
      role: 'COACH',
      title: 'Offensive Coordinator',
    },
  })

  for (const user of [qbUser, wrUser, lbUser]) {
    await db.orgMember.upsert({
      where: { userId_organizationId: { userId: user.id, organizationId: org.id } },
      update: {},
      create: {
        userId: user.id,
        organizationId: org.id,
        role: 'ATHLETE',
      },
    })
  }

  console.log('✅ Org members created')

  // ──────────────────────────────────────────────────────────
  // 6. SUBSCRIPTION
  // ──────────────────────────────────────────────────────────

  const trialEndsAt = new Date()
  trialEndsAt.setDate(trialEndsAt.getDate() + 30)

  await db.subscription.upsert({
    where: { organizationId: org.id },
    update: {},
    create: {
      organizationId: org.id,
      plan: 'FREE',
      status: 'TRIALING',
      trialEndsAt,
    },
  })

  console.log('✅ Subscription created')

  // ──────────────────────────────────────────────────────────
  // 7. TEAM
  // ──────────────────────────────────────────────────────────

  // Check if team already exists by name + org to support upsert-like logic
  let team = await db.team.findFirst({
    where: { organizationId: org.id, name: 'Varsity Offense' },
  })

  if (!team) {
    team = await db.team.create({
      data: {
        organizationId: org.id,
        name: 'Varsity Offense',
        sport: 'FOOTBALL',
      },
    })
  }

  console.log('✅ Team created')

  // ──────────────────────────────────────────────────────────
  // 8. ROSTER ENTRIES
  // ──────────────────────────────────────────────────────────

  const rosterData = [
    { profile: qbProfile, position: 'QUARTERBACK' as const, jerseyNumber: '10' },
    { profile: wrProfile, position: 'WIDE_RECEIVER' as const, jerseyNumber: '1' },
    { profile: lbProfile, position: 'LINEBACKER' as const, jerseyNumber: '55' },
  ]

  for (const entry of rosterData) {
    await db.rosterEntry.upsert({
      where: { teamId_athleteId: { teamId: team.id, athleteId: entry.profile.id } },
      update: {},
      create: {
        teamId: team.id,
        athleteId: entry.profile.id,
        position: entry.position,
        jerseyNumber: entry.jerseyNumber,
        depth: 1,
      },
    })
  }

  console.log('✅ Roster entries created')

  // ──────────────────────────────────────────────────────────
  // 9. CONCEPTS
  // ──────────────────────────────────────────────────────────

  const conceptDefs = [
    {
      name: 'Cover 2 Recognition',
      category: 'COVERAGE_RECOGNITION' as const,
      description: 'Identify Cover 2 coverage pre-snap and post-snap using safety depth and corner alignment.',
    },
    {
      name: 'Cover 3 Identification',
      category: 'COVERAGE_RECOGNITION' as const,
      description: 'Recognize Cover 3 by single high safety alignment and corner bail technique.',
    },
    {
      name: '4-3 Front Recognition',
      category: 'FRONTS_RECOGNITION' as const,
      description: 'Identify 4-3 defensive front by lineman alignment and linebacker positioning.',
    },
    {
      name: 'Blitz Pickup Assignments',
      category: 'BLITZ_PICKUP' as const,
      description: 'Understand protection responsibilities and individual blitz pickup assignments.',
    },
    {
      name: 'Route Adjustments vs Press',
      category: 'ROUTE_ADJUSTMENTS' as const,
      description: 'Adjust route stems and breaks based on press coverage technique.',
    },
  ]

  const concepts: Awaited<ReturnType<typeof db.concept.upsert>>[] = []

  for (const def of conceptDefs) {
    const existing = await db.concept.findFirst({
      where: { organizationId: org.id, name: def.name },
    })

    if (existing) {
      concepts.push(existing)
    } else {
      const concept = await db.concept.create({
        data: {
          organizationId: org.id,
          name: def.name,
          category: def.category,
          description: def.description,
          sport: 'FOOTBALL',
          isGlobal: false,
        },
      })
      concepts.push(concept)
    }
  }

  const [cover2Concept, cover3Concept] = concepts

  console.log('✅ Concepts created')

  // ──────────────────────────────────────────────────────────
  // 10. LEARNING MODULE
  // ──────────────────────────────────────────────────────────

  let module = await db.learningModule.findFirst({
    where: {
      organizationId: org.id,
      title: 'Cover 2 & Cover 3 Recognition',
    },
  })

  if (!module) {
    module = await db.learningModule.create({
      data: {
        organizationId: org.id,
        coachId: coachProfile.id,
        title: 'Cover 2 & Cover 3 Recognition',
        description:
          'Learn to identify Cover 2 and Cover 3 pre-snap and post-snap. Critical for route adjustments and quarterback reads.',
        status: 'PUBLISHED',
        sport: 'FOOTBALL',
        estimatedMinutes: 15,
        passingScore: 70,
        allowRetake: true,
        aiGenerated: false,
      },
    })
  }

  console.log('✅ Learning module created')

  // ──────────────────────────────────────────────────────────
  // 11. QUESTIONS
  // ──────────────────────────────────────────────────────────

  // Wipe any existing questions for idempotency
  await db.question.deleteMany({ where: { moduleId: module.id } })

  await db.question.createMany({
    data: [
      // Q1
      {
        moduleId: module.id,
        conceptId: cover2Concept.id,
        type: 'MULTIPLE_CHOICE',
        prompt: 'What is the primary indicator of Cover 2 coverage pre-snap?',
        options: [
          { id: 'a', text: 'Two safeties split at 10-12 yards', isCorrect: true },
          { id: 'b', text: 'Single high safety at 12-15 yards', isCorrect: false },
          { id: 'c', text: 'Corners pressing the line of scrimmage', isCorrect: false },
          { id: 'd', text: 'Linebackers in zone drops', isCorrect: false },
        ],
        correctAnswer: 'a',
        explanation:
          'Cover 2 is defined by two safeties split wide at 10-12 yards pre-snap, each responsible for a deep half.',
        pointValue: 10,
        orderIndex: 0,
      },
      // Q2
      {
        moduleId: module.id,
        conceptId: cover2Concept.id,
        type: 'TRUE_FALSE',
        prompt: 'In Cover 2, the safeties are responsible for the deep half of the field.',
        options: [
          { id: 'true', text: 'True', isCorrect: true },
          { id: 'false', text: 'False', isCorrect: false },
        ],
        correctAnswer: 'true',
        explanation:
          'Correct. Each safety owns one deep half in Cover 2, while the corners jam and release to flat zones.',
        pointValue: 10,
        orderIndex: 1,
      },
      // Q3
      {
        moduleId: module.id,
        conceptId: cover2Concept.id,
        type: 'MULTIPLE_CHOICE',
        prompt: 'How should a WR adjust their route against Cover 2 corners?',
        options: [
          { id: 'a', text: 'Stem outside and attack the flat', isCorrect: true },
          { id: 'b', text: 'Run directly at the corner', isCorrect: false },
          { id: 'c', text: 'Break inside immediately', isCorrect: false },
          { id: 'd', text: 'Run a vertical route up the seam', isCorrect: false },
        ],
        correctAnswer: 'a',
        explanation:
          'Against Cover 2 corners who will jam and drop, receivers should stem outside to create separation before the corner can jam, then attack the flat or the boundary-safety window.',
        pointValue: 10,
        orderIndex: 2,
      },
      // Q4
      {
        moduleId: module.id,
        conceptId: cover3Concept.id,
        type: 'TRUE_FALSE',
        prompt: 'Cover 3 features three deep defenders and four underneath.',
        options: [
          { id: 'true', text: 'True', isCorrect: true },
          { id: 'false', text: 'False', isCorrect: false },
        ],
        correctAnswer: 'true',
        explanation:
          'Cover 3 divides the deep field into three thirds — two corners and a single high safety — with four underneath zone defenders.',
        pointValue: 10,
        orderIndex: 3,
      },
      // Q5
      {
        moduleId: module.id,
        conceptId: cover3Concept.id,
        type: 'MULTIPLE_CHOICE',
        prompt: "What is the single high safety's responsibility in Cover 3?",
        options: [
          { id: 'a', text: 'Middle third of the field', isCorrect: true },
          { id: 'b', text: 'Strong side deep half', isCorrect: false },
          { id: 'c', text: 'Two-gap run defense', isCorrect: false },
          { id: 'd', text: 'Free roaming centerfield', isCorrect: false },
        ],
        correctAnswer: 'a',
        explanation:
          'In Cover 3 the free safety aligns at 12-15 yards in the middle of the field and owns the middle third deep zone.',
        pointValue: 10,
        orderIndex: 4,
      },
      // Q6
      {
        moduleId: module.id,
        conceptId: cover3Concept.id,
        type: 'MULTIPLE_CHOICE',
        prompt: 'Against Cover 3, which route combination attacks the coverage most effectively?',
        options: [
          {
            id: 'a',
            text: 'Flood concept — three receivers to one side at different depths',
            isCorrect: true,
          },
          { id: 'b', text: 'All receivers running verticals', isCorrect: false },
          { id: 'c', text: 'Short crossing routes only', isCorrect: false },
          { id: 'd', text: 'Screen passes to the boundary', isCorrect: false },
        ],
        correctAnswer: 'a',
        explanation:
          'The flood concept stresses Cover 3 by placing three receivers at different depths on one side, outnumbering the two underneath defenders in that half.',
        pointValue: 10,
        orderIndex: 5,
      },
      // Q7
      {
        moduleId: module.id,
        conceptId: cover2Concept.id,
        type: 'SHORT_ANSWER',
        prompt:
          'Name the two most common pre-snap indicators that distinguish Cover 2 from Cover 3.',
        correctAnswer: 'Safety alignment/depth and corner technique (press vs. off)',
        explanation:
          'Cover 2 shows two safeties split wide at 10-12 yards with corners in a press or off-man technique holding their alignment, while Cover 3 shows a single high safety near the hash and corners in a bail or cloud technique.',
        pointValue: 15,
        orderIndex: 6,
      },
      // Q8
      {
        moduleId: module.id,
        conceptId: cover2Concept.id,
        type: 'MULTIPLE_CHOICE',
        prompt: 'A WR running a corner route against Cover 2 should aim for which window?',
        options: [
          { id: 'a', text: 'The boundary between the corner and safety', isCorrect: true },
          { id: 'b', text: 'Over the top of the safety', isCorrect: false },
          { id: 'c', text: 'Between the two safeties', isCorrect: false },
          { id: 'd', text: 'In front of the corner', isCorrect: false },
        ],
        correctAnswer: 'a',
        explanation:
          'The corner route exploits the void between the Cover 2 corner (sinking to flat) and the safety (working to the deep half), attacking the boundary corner-safety seam at 15-18 yards.',
        pointValue: 10,
        orderIndex: 7,
      },
    ],
  })

  console.log('✅ Questions created')

  // ──────────────────────────────────────────────────────────
  // 12. MODULE ASSIGNMENT
  // ──────────────────────────────────────────────────────────

  const existingAssignment = await db.moduleAssignment.findFirst({
    where: { moduleId: module.id, teamId: team.id },
  })

  if (!existingAssignment) {
    await db.moduleAssignment.create({
      data: {
        moduleId: module.id,
        teamId: team.id,
        coachId: coachProfile.id,
        isActive: true,
      },
    })
  }

  console.log('✅ Module assignment created')

  // ──────────────────────────────────────────────────────────
  // 13. LEARNING STREAKS
  // ──────────────────────────────────────────────────────────

  const streakData = [
    { profile: qbProfile, currentStreak: 3, longestStreak: 7, totalSessions: 14, totalMinutes: 210 },
    { profile: wrProfile, currentStreak: 7, longestStreak: 7, totalSessions: 22, totalMinutes: 330 },
    { profile: lbProfile, currentStreak: 1, longestStreak: 5, totalSessions: 9, totalMinutes: 135 },
  ]

  for (const s of streakData) {
    await db.learningStreak.upsert({
      where: { athleteId: s.profile.id },
      update: {
        currentStreak: s.currentStreak,
        longestStreak: s.longestStreak,
        totalSessions: s.totalSessions,
        totalMinutes: s.totalMinutes,
        lastActiveDate: new Date(),
      },
      create: {
        athleteId: s.profile.id,
        currentStreak: s.currentStreak,
        longestStreak: s.longestStreak,
        totalSessions: s.totalSessions,
        totalMinutes: s.totalMinutes,
        lastActiveDate: new Date(),
      },
    })
  }

  console.log('✅ Learning streaks created')

  // ──────────────────────────────────────────────────────────
  // 14. SPORTS IQ SCORES
  // ──────────────────────────────────────────────────────────

  // Delete stale overall scores (conceptId IS NULL) before re-seeding
  await db.sportsIQScore.deleteMany({
    where: {
      athleteId: { in: [qbProfile.id, wrProfile.id, lbProfile.id] },
      conceptId: null,
    },
  })

  const iqData = [
    {
      profile: qbProfile,
      overallScore: 72,
      completionPct: 68,
      consistencyScore: 70,
      recentTrend: 4.2,
      readinessStatus: 'ALMOST_READY' as const,
    },
    {
      profile: wrProfile,
      overallScore: 81,
      completionPct: 85,
      consistencyScore: 78,
      recentTrend: 6.5,
      readinessStatus: 'READY' as const,
    },
    {
      profile: lbProfile,
      overallScore: 65,
      completionPct: 55,
      consistencyScore: 62,
      recentTrend: -1.8,
      readinessStatus: 'AT_RISK' as const,
    },
  ]

  for (const iq of iqData) {
    await db.sportsIQScore.create({
      data: {
        athleteId: iq.profile.id,
        overallScore: iq.overallScore,
        completionPct: iq.completionPct,
        consistencyScore: iq.consistencyScore,
        recentTrend: iq.recentTrend,
        readinessStatus: iq.readinessStatus,
        conceptId: null,
        calculatedAt: new Date(),
      },
    })
  }

  // Per-concept IQ scores for QB (Jordan Williams) — used in the scores page
  const conceptScoreMap = [
    { concept: concepts[0], score: 78, status: 'ALMOST_READY' as const }, // Cover 2
    { concept: concepts[1], score: 65, status: 'AT_RISK' as const },       // Cover 3
    { concept: concepts[2], score: 74, status: 'ALMOST_READY' as const },  // 4-3 Front
    { concept: concepts[3], score: 80, status: 'READY' as const },         // Blitz Pickup
    { concept: concepts[4], score: 71, status: 'ALMOST_READY' as const },  // Route Adjustments
  ]

  await db.sportsIQScore.deleteMany({
    where: {
      athleteId: qbProfile.id,
      conceptId: { in: conceptScoreMap.map((c) => c.concept.id) },
    },
  })

  for (const entry of conceptScoreMap) {
    await db.sportsIQScore.create({
      data: {
        athleteId: qbProfile.id,
        conceptId: entry.concept.id,
        overallScore: entry.score,
        completionPct: entry.score - 5,
        consistencyScore: entry.score - 3,
        recentTrend: 2.0,
        readinessStatus: entry.status,
        calculatedAt: new Date(),
      },
    })
  }

  console.log('✅ Sports IQ scores created')

  // ──────────────────────────────────────────────────────────
  // 15. COACH FEEDBACK
  // ──────────────────────────────────────────────────────────

  const existingFeedback = await db.coachFeedback.findFirst({
    where: { coachId: coachProfile.id, athleteId: qbProfile.id },
  })

  if (!existingFeedback) {
    await db.coachFeedback.create({
      data: {
        fromId: coachUser.id,
        coachId: coachProfile.id,
        athleteId: qbProfile.id,
        content:
          'Strong improvement on coverage recognition. Focus on identifying Cover 3 rotations post-snap.',
        isPrivate: false,
      },
    })
  }

  console.log('✅ Coach feedback created')
  console.log('\n🎉 Seed complete!')
  console.log('\nDemo credentials (password: password123)')
  console.log('  Admin  → admin@trainai.app')
  console.log('  Coach  → coach@trainai.app')
  console.log('  QB     → qb@trainai.app')
  console.log('  WR     → wr@trainai.app')
  console.log('  LB     → lb@trainai.app')
}

main()
  .then(() => db.$disconnect())
  .catch((err) => {
    console.error(err)
    db.$disconnect()
    process.exit(1)
  })
