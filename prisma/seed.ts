import { PrismaClient, UserRole, Sport, Position, ModuleStatus, QuestionType, ReadinessStatus, SubscriptionPlan, SubscriptionStatus, FeedbackType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Train AI database...')

  // ─── Clean existing data ──────────────────────────────────────────────────
  await prisma.aIGenerationLog.deleteMany()
  await prisma.coachFeedback.deleteMany()
  await prisma.conceptScore.deleteMany()
  await prisma.sportsIQScore.deleteMany()
  await prisma.learningStreak.deleteMany()
  await prisma.questionResponse.deleteMany()
  await prisma.moduleAttempt.deleteMany()
  await prisma.moduleAssignment.deleteMany()
  await prisma.question.deleteMany()
  await prisma.learningModule.deleteMany()
  await prisma.rosterEntry.deleteMany()
  await prisma.team.deleteMany()
  await prisma.subscription.deleteMany()
  await prisma.orgMembership.deleteMany()
  await prisma.organization.deleteMany()
  await prisma.coachProfile.deleteMany()
  await prisma.athleteProfile.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()

  const passwordHash = await bcrypt.hash('password123', 12)

  // ─── Users ────────────────────────────────────────────────────────────────
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@trainai.app',
      name: 'Admin User',
      password: passwordHash,
      role: UserRole.SUPER_ADMIN,
    },
  })

  const coachUser = await prisma.user.create({
    data: {
      email: 'coach@trainai.app',
      name: 'Marcus Davis',
      password: passwordHash,
      role: UserRole.COACH,
    },
  })

  const qbUser = await prisma.user.create({
    data: {
      email: 'qb@trainai.app',
      name: 'Jordan Williams',
      password: passwordHash,
      role: UserRole.ATHLETE,
    },
  })

  const wrUser = await prisma.user.create({
    data: {
      email: 'wr@trainai.app',
      name: 'DeShawn Carter',
      password: passwordHash,
      role: UserRole.ATHLETE,
    },
  })

  const lbUser = await prisma.user.create({
    data: {
      email: 'lb@trainai.app',
      name: 'Marcus Johnson',
      password: passwordHash,
      role: UserRole.ATHLETE,
    },
  })

  console.log('✅ Users created')

  // ─── Profiles ─────────────────────────────────────────────────────────────
  const coachProfile = await prisma.coachProfile.create({
    data: {
      userId: coachUser.id,
      firstName: 'Marcus',
      lastName: 'Davis',
      title: 'Offensive Coordinator',
    },
  })

  const qbProfile = await prisma.athleteProfile.create({
    data: {
      userId: qbUser.id,
      firstName: 'Jordan',
      lastName: 'Williams',
      primaryPosition: Position.QUARTERBACK,
      gradYear: 2025,
      heightInches: 75,
      weightLbs: 210,
    },
  })

  const wrProfile = await prisma.athleteProfile.create({
    data: {
      userId: wrUser.id,
      firstName: 'DeShawn',
      lastName: 'Carter',
      primaryPosition: Position.WIDE_RECEIVER,
      gradYear: 2025,
      heightInches: 72,
      weightLbs: 185,
    },
  })

  const lbProfile = await prisma.athleteProfile.create({
    data: {
      userId: lbUser.id,
      firstName: 'Marcus',
      lastName: 'Johnson',
      primaryPosition: Position.LINEBACKER,
      gradYear: 2026,
      heightInches: 73,
      weightLbs: 230,
    },
  })

  console.log('✅ Profiles created')

  // ─── Organization ─────────────────────────────────────────────────────────
  const org = await prisma.organization.create({
    data: {
      name: 'Eastside Eagles',
      slug: 'eastside-eagles',
      sport: Sport.FOOTBALL,
    },
  })

  const trialEnd = new Date()
  trialEnd.setDate(trialEnd.getDate() + 30)

  await prisma.subscription.create({
    data: {
      organizationId: org.id,
      plan: SubscriptionPlan.FREE,
      status: SubscriptionStatus.TRIALING,
      trialEndsAt: trialEnd,
      athleteLimit: 5,
      teamLimit: 1,
    },
  })

  // Org memberships
  await prisma.orgMembership.createMany({
    data: [
      { organizationId: org.id, userId: coachUser.id, role: UserRole.COACH },
      { organizationId: org.id, userId: qbUser.id, role: UserRole.ATHLETE },
      { organizationId: org.id, userId: wrUser.id, role: UserRole.ATHLETE },
      { organizationId: org.id, userId: lbUser.id, role: UserRole.ATHLETE },
    ],
  })

  console.log('✅ Organization created')

  // ─── Team ─────────────────────────────────────────────────────────────────
  const team = await prisma.team.create({
    data: {
      organizationId: org.id,
      name: 'Varsity Football',
    },
  })

  await prisma.rosterEntry.createMany({
    data: [
      { teamId: team.id, athleteId: qbProfile.id, position: Position.QUARTERBACK, jerseyNumber: 12 },
      { teamId: team.id, athleteId: wrProfile.id, position: Position.WIDE_RECEIVER, jerseyNumber: 84 },
      { teamId: team.id, athleteId: lbProfile.id, position: Position.LINEBACKER, jerseyNumber: 52 },
    ],
  })

  console.log('✅ Team and roster created')

  // ─── Module ───────────────────────────────────────────────────────────────
  const module1 = await prisma.learningModule.create({
    data: {
      organizationId: org.id,
      coachId: coachProfile.id,
      title: 'Cover 2 & Cover 3 Recognition',
      description: 'Learn to identify and attack Cover 2 and Cover 3 defensive coverages pre-snap and post-snap. Critical for offensive players to understand coverage shells.',
      sport: Sport.FOOTBALL,
      position: Position.QUARTERBACK,
      status: ModuleStatus.PUBLISHED,
      estimatedMinutes: 10,
      passingScore: 70,
      aiGenerated: false,
      allowRetake: true,
    },
  })

  // Assign to team
  await prisma.moduleAssignment.create({
    data: {
      moduleId: module1.id,
      teamId: team.id,
    },
  })

  // Questions
  const questions = await Promise.all([
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.MULTIPLE_CHOICE,
        prompt: 'In Cover 2, how many deep zones are there and who is responsible for them?',
        options: {
          A: '1 deep zone — Free Safety',
          B: '2 deep zones — Both Safeties',
          C: '3 deep zones — Both Safeties and Middle Linebacker',
          D: '4 deep zones — Both Safeties and Both Corners',
        },
        correctAnswer: 'B',
        explanation: 'Cover 2 splits the deep field in half with both safeties taking the deep halves. Corners play flats and linebackers cover underneath zones.',
        pointValue: 10,
        orderIndex: 0,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.MULTIPLE_CHOICE,
        prompt: 'What is the primary coverage responsibility of the cornerbacks in Cover 2?',
        options: {
          A: 'Deep half coverage',
          B: 'Man coverage on the wide receiver',
          C: 'Flat zones (up to 5-8 yards)',
          D: 'Hook/curl zones',
        },
        correctAnswer: 'C',
        explanation: 'In Cover 2, corners are responsible for the flats — short outside zones. They must funnel receivers inside to linebackers while protecting their flat.',
        pointValue: 10,
        orderIndex: 1,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.TRUE_FALSE,
        prompt: 'In Cover 3, the free safety aligns deeper pre-snap than in Cover 2.',
        options: { A: 'True', B: 'False' },
        correctAnswer: 'A',
        explanation: 'True. In Cover 3, the free safety must get deep to cover the middle third of the field. Pre-snap, you will see the safety align deeper (12-15+ yards) compared to Cover 2 where both safeties split.',
        pointValue: 10,
        orderIndex: 2,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.MULTIPLE_CHOICE,
        prompt: 'Which route combination is most effective against Cover 2 defense?',
        options: {
          A: 'Four verticals',
          B: 'Flood concept (flat, curl, corner)',
          C: 'Mesh concept (crossing routes)',
          D: 'All-go routes',
        },
        correctAnswer: 'B',
        explanation: 'The flood concept attacks Cover 2 by stressing the corner with a flat route and a corner route behind them, while a curl occupies the linebacker.',
        pointValue: 10,
        orderIndex: 3,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.MULTIPLE_CHOICE,
        prompt: 'How many deep zones does Cover 3 divide the field into?',
        options: {
          A: '2 zones',
          B: '3 zones',
          C: '4 zones',
          D: '5 zones',
        },
        correctAnswer: 'B',
        explanation: 'Cover 3 divides the deep field into three equal thirds: left third (corner), middle third (free safety), right third (corner or strong safety).',
        pointValue: 10,
        orderIndex: 4,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.TRUE_FALSE,
        prompt: 'Four verticals is an effective concept to attack Cover 3 because it puts stress on all three deep defenders.',
        options: { A: 'True', B: 'False' },
        correctAnswer: 'A',
        explanation: 'True. Four verticals stresses all deep zone defenders in Cover 3, especially the middle safety who must choose between two inside verticals.',
        pointValue: 10,
        orderIndex: 5,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.MULTIPLE_CHOICE,
        prompt: 'What pre-snap indicator most reliably identifies Cover 2 vs Cover 3?',
        options: {
          A: 'Number of linebackers in the box',
          B: 'Safety depth and alignment',
          C: 'Cornerback press or off coverage',
          D: 'Defensive line formation',
        },
        correctAnswer: 'B',
        explanation: 'Safety alignment and depth is the primary key. In Cover 2, both safeties are at similar depths (~8-10 yards). In Cover 3, the free safety is much deeper (12-15 yards) to cover the middle third.',
        pointValue: 10,
        orderIndex: 6,
      },
    }),
    prisma.question.create({
      data: {
        moduleId: module1.id,
        type: QuestionType.MULTIPLE_CHOICE,
        prompt: 'Against Cover 3, where is the most vulnerable throwing window?',
        options: {
          A: 'Deep seam routes between corner and safety',
          B: 'Outside fade routes',
          C: 'Short slant routes',
          D: 'Underneath crossing routes',
        },
        correctAnswer: 'A',
        explanation: 'The seam/vertical route between the corner and safety (the "hole" in Cover 3) is the most vulnerable window. Post routes and dig routes can exploit these voids.',
        pointValue: 10,
        orderIndex: 7,
      },
    }),
  ])

  console.log('✅ Module and questions created')

  // ─── SportsIQ Scores ──────────────────────────────────────────────────────
  const qbIQ = await prisma.sportsIQScore.create({
    data: {
      athleteId: qbProfile.id,
      overallScore: 72,
      completionPct: 65.0,
      consistencyScore: 70,
      recentTrend: 3.5,
      readinessStatus: ReadinessStatus.ALMOST_READY,
    },
  })

  const wrIQ = await prisma.sportsIQScore.create({
    data: {
      athleteId: wrProfile.id,
      overallScore: 81,
      completionPct: 80.0,
      consistencyScore: 82,
      recentTrend: 5.0,
      readinessStatus: ReadinessStatus.READY,
    },
  })

  const lbIQ = await prisma.sportsIQScore.create({
    data: {
      athleteId: lbProfile.id,
      overallScore: 65,
      completionPct: 50.0,
      consistencyScore: 60,
      recentTrend: -1.5,
      readinessStatus: ReadinessStatus.AT_RISK,
    },
  })

  // Concept scores for QB
  await prisma.conceptScore.createMany({
    data: [
      { athleteId: qbProfile.id, iqScoreId: qbIQ.id, category: 'Coverages', score: 75, attempts: 3 },
      { athleteId: qbProfile.id, iqScoreId: qbIQ.id, category: 'Fronts', score: 68, attempts: 2 },
      { athleteId: qbProfile.id, iqScoreId: qbIQ.id, category: 'Blitz Recognition', score: 70, attempts: 2 },
      { athleteId: qbProfile.id, iqScoreId: qbIQ.id, category: 'Route Concepts', score: 78, attempts: 3 },
      { athleteId: qbProfile.id, iqScoreId: qbIQ.id, category: 'Assignments', score: 65, attempts: 2 },
    ],
  })

  // Concept scores for WR
  await prisma.conceptScore.createMany({
    data: [
      { athleteId: wrProfile.id, iqScoreId: wrIQ.id, category: 'Coverages', score: 82, attempts: 4 },
      { athleteId: wrProfile.id, iqScoreId: wrIQ.id, category: 'Route Running', score: 88, attempts: 4 },
      { athleteId: wrProfile.id, iqScoreId: wrIQ.id, category: 'Blocking', score: 72, attempts: 2 },
      { athleteId: wrProfile.id, iqScoreId: wrIQ.id, category: 'Assignments', score: 80, attempts: 3 },
      { athleteId: wrProfile.id, iqScoreId: wrIQ.id, category: 'Adjustments', score: 85, attempts: 3 },
    ],
  })

  // Concept scores for LB
  await prisma.conceptScore.createMany({
    data: [
      { athleteId: lbProfile.id, iqScoreId: lbIQ.id, category: 'Coverages', score: 60, attempts: 2 },
      { athleteId: lbProfile.id, iqScoreId: lbIQ.id, category: 'Fronts', score: 70, attempts: 2 },
      { athleteId: lbProfile.id, iqScoreId: lbIQ.id, category: 'Gap Assignments', score: 68, attempts: 2 },
      { athleteId: lbProfile.id, iqScoreId: lbIQ.id, category: 'Blitz Packages', score: 55, attempts: 1 },
      { athleteId: lbProfile.id, iqScoreId: lbIQ.id, category: 'Run Fits', score: 72, attempts: 2 },
    ],
  })

  console.log('✅ IQ scores created')

  // ─── Learning Streaks ─────────────────────────────────────────────────────
  await prisma.learningStreak.createMany({
    data: [
      {
        athleteId: qbProfile.id,
        currentStreak: 3,
        longestStreak: 7,
        totalSessions: 12,
        totalMinutes: 95,
        lastActivityAt: new Date(),
      },
      {
        athleteId: wrProfile.id,
        currentStreak: 7,
        longestStreak: 12,
        totalSessions: 18,
        totalMinutes: 165,
        lastActivityAt: new Date(),
      },
      {
        athleteId: lbProfile.id,
        currentStreak: 1,
        longestStreak: 4,
        totalSessions: 6,
        totalMinutes: 42,
        lastActivityAt: new Date(),
      },
    ],
  })

  console.log('✅ Learning streaks created')

  // ─── Coach Feedback ────────────────────────────────────────────────────────
  await prisma.coachFeedback.create({
    data: {
      coachId: coachProfile.id,
      athleteId: qbProfile.id,
      moduleId: module1.id,
      content: 'Strong improvement on coverage recognition this week. Work on Cover 3 rotations post-snap.',
      type: FeedbackType.MODULE_SPECIFIC,
    },
  })

  await prisma.coachFeedback.create({
    data: {
      coachId: coachProfile.id,
      athleteId: lbProfile.id,
      content: 'Need to spend more time on blitz package recognition. Schedule extra film review sessions.',
      type: FeedbackType.PERFORMANCE,
    },
  })

  // ─── Module Attempt (completed) for QB ────────────────────────────────────
  const attempt = await prisma.moduleAttempt.create({
    data: {
      moduleId: module1.id,
      athleteId: qbProfile.id,
      status: 'COMPLETED',
      score: 75,
      earnedPoints: 60,
      totalPoints: 80,
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      timeSeconds: 420,
    },
  })

  await prisma.questionResponse.createMany({
    data: [
      { attemptId: attempt.id, questionId: questions[0].id, answer: 'B', isCorrect: true, pointsEarned: 10 },
      { attemptId: attempt.id, questionId: questions[1].id, answer: 'C', isCorrect: true, pointsEarned: 10 },
      { attemptId: attempt.id, questionId: questions[2].id, answer: 'A', isCorrect: true, pointsEarned: 10 },
      { attemptId: attempt.id, questionId: questions[3].id, answer: 'A', isCorrect: false, pointsEarned: 0 },
      { attemptId: attempt.id, questionId: questions[4].id, answer: 'B', isCorrect: true, pointsEarned: 10 },
      { attemptId: attempt.id, questionId: questions[5].id, answer: 'A', isCorrect: true, pointsEarned: 10 },
      { attemptId: attempt.id, questionId: questions[6].id, answer: 'A', isCorrect: false, pointsEarned: 0 },
      { attemptId: attempt.id, questionId: questions[7].id, answer: 'A', isCorrect: true, pointsEarned: 10 },
    ],
  })

  // Completed attempt for WR
  const wrAttempt = await prisma.moduleAttempt.create({
    data: {
      moduleId: module1.id,
      athleteId: wrProfile.id,
      status: 'COMPLETED',
      score: 88,
      earnedPoints: 70,
      totalPoints: 80,
      completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      timeSeconds: 380,
    },
  })

  await prisma.questionResponse.createMany({
    data: [
      { attemptId: wrAttempt.id, questionId: questions[0].id, answer: 'B', isCorrect: true, pointsEarned: 10 },
      { attemptId: wrAttempt.id, questionId: questions[1].id, answer: 'C', isCorrect: true, pointsEarned: 10 },
      { attemptId: wrAttempt.id, questionId: questions[2].id, answer: 'A', isCorrect: true, pointsEarned: 10 },
      { attemptId: wrAttempt.id, questionId: questions[3].id, answer: 'B', isCorrect: true, pointsEarned: 10 },
      { attemptId: wrAttempt.id, questionId: questions[4].id, answer: 'B', isCorrect: true, pointsEarned: 10 },
      { attemptId: wrAttempt.id, questionId: questions[5].id, answer: 'A', isCorrect: true, pointsEarned: 10 },
      { attemptId: wrAttempt.id, questionId: questions[6].id, answer: 'A', isCorrect: false, pointsEarned: 0 },
      { attemptId: wrAttempt.id, questionId: questions[7].id, answer: 'A', isCorrect: true, pointsEarned: 10 },
    ],
  })

  console.log('✅ Module attempts created')
  console.log('\n🎉 Seed complete! Demo accounts:')
  console.log('  Admin:    admin@trainai.app / password123')
  console.log('  Coach:    coach@trainai.app / password123')
  console.log('  QB:       qb@trainai.app    / password123')
  console.log('  WR:       wr@trainai.app    / password123')
  console.log('  LB:       lb@trainai.app    / password123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
