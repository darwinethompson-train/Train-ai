import type {
  User,
  AthleteProfile,
  CoachProfile,
  Organization,
  Team,
  LearningModule,
  Question,
  ModuleAttempt,
  SportsIQScore,
  LearningStreak,
  CoachFeedback,
  Subscription,
  RosterEntry,
  ConceptScore,
} from '@prisma/client'

export type {
  User,
  AthleteProfile,
  CoachProfile,
  Organization,
  Team,
  LearningModule,
  Question,
  ModuleAttempt,
  SportsIQScore,
  LearningStreak,
  CoachFeedback,
  Subscription,
  RosterEntry,
  ConceptScore,
}

export type AthleteWithProfile = User & {
  athleteProfile: AthleteProfile & {
    iqScore: SportsIQScore | null
    learningStreak: LearningStreak | null
  }
}

export type ModuleWithQuestions = LearningModule & {
  questions: Question[]
}

export type AttemptWithResponses = ModuleAttempt & {
  responses: Array<{
    id: string
    questionId: string
    answer: string
    isCorrect: boolean
    pointsEarned: number
  }>
}

export type AthleteRosterEntry = RosterEntry & {
  athlete: AthleteProfile & {
    user: { email: string; name: string | null }
    iqScore: SportsIQScore | null
    learningStreak: LearningStreak | null
  }
}

export interface DashboardStats {
  totalModules: number
  completedModules: number
  avgScore: number
  currentStreak: number
  iqScore: number
  readinessStatus: string
}

export interface QuizQuestion {
  id: string
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER'
  prompt: string
  options?: Record<string, string>
  correctAnswer?: string
  explanation?: string
  pointValue: number
  orderIndex: number
}

export interface QuizState {
  attemptId: string
  moduleId: string
  questions: QuizQuestion[]
  currentIndex: number
  answers: Record<string, string>
  isSubmitting: boolean
  isComplete: boolean
}

export interface NavItem {
  label: string
  href: string
  icon: string
  roles?: string[]
}

// Next-auth session extensions
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string | null
      image: string | null
      role: string
    }
  }
  interface User {
    role?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    role?: string
  }
}
