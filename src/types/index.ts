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
  Subscription,
  UserRole,
  Sport,
  Position,
  ReadinessStatus,
  SubscriptionPlan,
} from '@prisma/client'

// ============================================================
// Extended Types with Relations
// ============================================================

export type AthleteWithProfile = User & {
  athleteProfile: AthleteProfile | null
}

export type AthleteProfileFull = AthleteProfile & {
  user: User
  iqScores: SportsIQScore[]
  streaks: LearningStreak | null
  moduleAttempts: (ModuleAttempt & {
    module: LearningModule
  })[]
}

export type CoachProfileFull = CoachProfile & {
  user: User
  modules: LearningModule[]
}

export type OrgWithRelations = Organization & {
  teams: Team[]
  subscription: Subscription | null
  _count: {
    members: number
  }
}

export type ModuleWithQuestions = LearningModule & {
  questions: Question[]
  _count: {
    attempts: number
    assignments: number
  }
}

export type AttemptWithResponses = ModuleAttempt & {
  module: LearningModule
  responses: {
    questionId: string
    answer: string
    isCorrect: boolean
    pointsEarned: number
  }[]
}

// ============================================================
// Dashboard Data Types
// ============================================================

export interface AthleteStats {
  totalModules: number
  completedModules: number
  averageScore: number
  currentStreak: number
  totalMinutes: number
  iqScore: number
  readinessStatus: ReadinessStatus
  trend: 'up' | 'down' | 'stable'
}

export interface CoachStats {
  totalAthletes: number
  activeAthletes: number
  readyCount: number
  atRiskCount: number
  avgTeamScore: number
  modulesPublished: number
  completionRate: number
}

export interface TeamReadiness {
  athleteId: string
  athleteName: string
  position: Position
  iqScore: number
  readinessStatus: ReadinessStatus
  lastActive: Date | null
  completionPct: number
}

// ============================================================
// API Response Types
// ============================================================

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

// ============================================================
// Quiz Engine Types
// ============================================================

export interface QuestionOption {
  id: string
  text: string
  isCorrect: boolean
  explanation?: string
}

export interface ActiveQuestion {
  id: string
  type: string
  prompt: string
  imageUrl?: string | null
  videoUrl?: string | null
  options?: QuestionOption[]
  pointValue: number
  orderIndex: number
  timeLimit?: number | null
}

export interface QuizSession {
  attemptId: string
  moduleId: string
  questions: ActiveQuestion[]
  currentIndex: number
  answers: Record<string, string>
  startedAt: Date
}

export interface QuizResult {
  attemptId: string
  score: number
  earnedPoints: number
  totalPoints: number
  correctCount: number
  totalQuestions: number
  timeTaken: number
  passed: boolean
  passingScore: number
}

// ============================================================
// AI Generation Types
// ============================================================

export interface AIQuizGenerationRequest {
  content: string
  moduleTitle: string
  sport: Sport
  position?: Position
  questionCount: number
  questionTypes?: string[]
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  focusConcepts?: string[]
}

export interface AIGeneratedQuestion {
  type: string
  prompt: string
  options?: QuestionOption[]
  correctAnswer?: string
  explanation: string
  conceptCategory?: string
  difficulty?: string
}

// ============================================================
// Billing Types
// ============================================================

export type PlanFeatures = {
  athletes: number
  teams: number
  modulesPerMonth: number
  aiGenerations: number
  analytics: boolean
  advancedReporting: boolean
  customBranding: boolean
  apiAccess: boolean
  prioritySupport: boolean
}

export const PLAN_FEATURES: Record<SubscriptionPlan, PlanFeatures> = {
  FREE: {
    athletes: 5,
    teams: 1,
    modulesPerMonth: 3,
    aiGenerations: 5,
    analytics: false,
    advancedReporting: false,
    customBranding: false,
    apiAccess: false,
    prioritySupport: false,
  },
  STARTER: {
    athletes: 25,
    teams: 2,
    modulesPerMonth: 20,
    aiGenerations: 50,
    analytics: true,
    advancedReporting: false,
    customBranding: false,
    apiAccess: false,
    prioritySupport: false,
  },
  PRO: {
    athletes: 75,
    teams: 5,
    modulesPerMonth: 100,
    aiGenerations: 200,
    analytics: true,
    advancedReporting: true,
    customBranding: true,
    apiAccess: false,
    prioritySupport: true,
  },
  ELITE: {
    athletes: 250,
    teams: 20,
    modulesPerMonth: -1, // unlimited
    aiGenerations: -1, // unlimited
    analytics: true,
    advancedReporting: true,
    customBranding: true,
    apiAccess: true,
    prioritySupport: true,
  },
  ENTERPRISE: {
    athletes: -1,
    teams: -1,
    modulesPerMonth: -1,
    aiGenerations: -1,
    analytics: true,
    advancedReporting: true,
    customBranding: true,
    apiAccess: true,
    prioritySupport: true,
  },
}

// ============================================================
// NextAuth Type Extensions
// ============================================================

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: UserRole
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: UserRole
  }
}
