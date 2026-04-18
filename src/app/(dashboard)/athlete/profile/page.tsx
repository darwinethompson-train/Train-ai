import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { User, Edit, Award, Target, Calendar, Ruler, Weight, School } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IQScoreRing } from '@/components/dashboard/iq-score-ring'
import { ReadinessBadge } from '@/components/dashboard/readiness-badge'
import { formatPosition, formatHeight, formatDate } from '@/lib/utils'
import Link from 'next/link'

export default async function AthleteProfilePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const athlete = await db.athleteProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      user: true,
      iqScores: { orderBy: { calculatedAt: 'desc' }, take: 1 },
      streaks: true,
      moduleAttempts: {
        where: { status: 'COMPLETED' },
        include: { module: { select: { title: true } } },
        orderBy: { completedAt: 'desc' },
        take: 5,
      },
      rosterEntries: {
        where: { isActive: true },
        include: { team: { include: { organization: true } } },
      },
    },
  })

  if (!athlete) redirect('/athlete/dashboard')

  const iqScore = athlete.iqScores[0]
  const initials = `${athlete.firstName[0]}${athlete.lastName?.[0] ?? ''}`.toUpperCase()
  const team = athlete.rosterEntries[0]?.team
  const org = team?.organization

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">My Profile</h1>
        <Link href="/athlete/profile/edit">
          <Button variant="outline" size="sm">
            <Edit className="w-4 h-4 mr-2" /> Edit profile
          </Button>
        </Link>
      </div>

      {/* Profile card */}
      <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-2xl overflow-hidden">
        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-charcoal-800 via-volt-500/10 to-charcoal-800" />

        {/* Content */}
        <div className="px-6 pb-6">
          <div className="flex items-end gap-5 -mt-10 mb-6">
            <Avatar className="w-20 h-20 border-4 border-charcoal-900">
              <AvatarImage src={athlete.photoUrl ?? undefined} />
              <AvatarFallback className="text-xl font-black bg-volt-500/10 text-volt-400">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="pb-1 flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-black">
                  {athlete.firstName} {athlete.lastName}
                </h2>
                {iqScore && <ReadinessBadge status={iqScore.readinessStatus} />}
              </div>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" />
                  {formatPosition(athlete.primaryPosition)}
                </span>
                {org && (
                  <span className="flex items-center gap-1">
                    <School className="w-3.5 h-3.5" />
                    {org.name}
                  </span>
                )}
                {athlete.gradYear && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Class of {athlete.gradYear}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {athlete.heightInches && (
              <div className="text-center p-3 bg-charcoal-800/40 rounded-lg">
                <Ruler className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                <div className="font-bold">{formatHeight(athlete.heightInches)}</div>
                <div className="text-xs text-muted-foreground">Height</div>
              </div>
            )}
            {athlete.weightLbs && (
              <div className="text-center p-3 bg-charcoal-800/40 rounded-lg">
                <Weight className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                <div className="font-bold">{athlete.weightLbs} lbs</div>
                <div className="text-xs text-muted-foreground">Weight</div>
              </div>
            )}
            <div className="text-center p-3 bg-charcoal-800/40 rounded-lg">
              <Award className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <div className="font-bold">{athlete.moduleAttempts.length}</div>
              <div className="text-xs text-muted-foreground">Modules Done</div>
            </div>
            <div className="text-center p-3 bg-charcoal-800/40 rounded-lg">
              <Target className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <div className="font-bold">{athlete.streaks?.currentStreak ?? 0}</div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* IQ Score card */}
      {iqScore && (
        <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-2xl p-6">
          <h3 className="font-bold mb-6">Sports Intelligence</h3>
          <div className="flex items-center gap-8">
            <IQScoreRing score={iqScore.overallScore} size="lg" />
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">Completion</span>
                  <span className="font-semibold">{Math.round(iqScore.completionPct)}%</span>
                </div>
                <div className="h-2 bg-charcoal-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-volt-500 rounded-full transition-all"
                    style={{ width: `${iqScore.completionPct}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">Consistency</span>
                  <span className="font-semibold">{Math.round(iqScore.consistencyScore)}%</span>
                </div>
                <div className="h-2 bg-charcoal-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${iqScore.consistencyScore}%` }}
                  />
                </div>
              </div>
              <div className="pt-2">
                <Badge variant={iqScore.recentTrend >= 0 ? 'success' : 'destructive'}>
                  {iqScore.recentTrend >= 0 ? '+' : ''}
                  {Math.round(iqScore.recentTrend)}% trend
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bio */}
      {athlete.bio && (
        <div className="bg-charcoal-900/60 border border-charcoal-800/50 rounded-2xl p-6">
          <h3 className="font-bold mb-3">About</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{athlete.bio}</p>
        </div>
      )}
    </div>
  )
}
