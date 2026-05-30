import Link from "next/link"
import { db } from "@/lib/db"
import { BrainCircuit, Briefcase, Kanban, TrendingUp, CalendarClock, Flame } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const dynamic = "force-dynamic"

export default async function Dashboard() {
  const [
    totalQuestions,
    practiceCount,
    activeApps,
    interviewingCount,
    newJobsToday,
    upcomingRounds,
  ] = await Promise.all([
    db.question.count(),
    db.recording.count({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
    }),
    db.application.count({ where: { status: { in: ["preparing", "applied", "interviewing"] } } }),
    db.application.count({ where: { status: "interviewing" } }),
    db.jobListing.count({
      where: { discoveredAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, status: "new" },
    }),
    db.interviewRound.findMany({
      where: {
        status: "scheduled",
        scheduledAt: {
          gte: new Date(),
          lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: { application: { include: { job: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 3,
    }),
  ])

  const lowPractice = practiceCount < 5

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Good morning, Ryan</h1>
        <p className="text-neutral-400 text-sm mt-1">Here&apos;s your job search at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Active Applications" value={activeApps} icon={Briefcase} color="blue" />
        <StatCard label="In Interview" value={interviewingCount} icon={TrendingUp} color="purple" />
        <StatCard label="New Jobs Today" value={newJobsToday} icon={Flame} color="orange" href="/jobs/feed" />
        <StatCard label="Practiced (7d)" value={practiceCount} icon={BrainCircuit} color="green" href="/prep" />
      </div>

      {upcomingRounds.length > 0 && (
        <section>
          <h2 className="text-sm font-medium text-neutral-400 uppercase tracking-wider mb-3">Upcoming Interviews</h2>
          <div className="space-y-2">
            {upcomingRounds.map((round) => {
              const daysUntil = Math.ceil(
                (new Date(round.scheduledAt!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              )
              return (
                <Link
                  key={round.id}
                  href={`/tracker/${round.applicationId}`}
                  className="flex items-center justify-between p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <CalendarClock size={18} className="text-purple-400 shrink-0" />
                    <div>
                      <p className="font-medium text-sm">{round.application.job.company}</p>
                      <p className="text-neutral-400 text-xs">Round {round.roundNumber} · {round.type}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-xs ${daysUntil <= 2 ? "border-orange-500 text-orange-400" : "border-purple-500 text-purple-400"}`}>
                    {daysUntil === 0 ? "Today" : daysUntil === 1 ? "Tomorrow" : `${daysUntil}d`}
                  </Badge>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {lowPractice && (
        <div className="flex items-center justify-between p-4 bg-green-950/40 border border-green-800/50 rounded-xl">
          <div className="flex items-center gap-3">
            <BrainCircuit size={18} className="text-green-400" />
            <div>
              <p className="font-medium text-sm">Time to practice</p>
              <p className="text-neutral-400 text-xs">{practiceCount} questions practiced this week. Keep the habit going.</p>
            </div>
          </div>
          <Link href="/prep" className="shrink-0 inline-flex items-center px-3 py-1.5 rounded-lg bg-green-700 hover:bg-green-600 text-white text-sm font-medium transition-colors">
            Start now
          </Link>
        </div>
      )}

      <section>
        <h2 className="text-sm font-medium text-neutral-400 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <QuickAction href="/prep" icon={BrainCircuit} label="Practice questions" sub={`${totalQuestions} questions in bank`} color="green" />
          <QuickAction href="/jobs/feed" icon={Briefcase} label="Review new jobs" sub={newJobsToday > 0 ? `${newJobsToday} new today` : "Check for listings"} color="orange" />
          <QuickAction href="/tracker" icon={Kanban} label="View pipeline" sub={`${activeApps} active applications`} color="purple" />
        </div>
      </section>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, color, href }: {
  label: string; value: number; icon: React.ElementType; color: string; href?: string
}) {
  const colors: Record<string, string> = {
    blue: "text-blue-400", purple: "text-purple-400", orange: "text-orange-400", green: "text-green-400"
  }
  const card = (
    <Card className="bg-neutral-900 border-neutral-800 hover:border-neutral-600 transition-colors cursor-pointer">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-xs text-neutral-400 font-normal flex items-center gap-2">
          <Icon size={14} className={colors[color]} />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <p className="text-3xl font-bold text-white">{value}</p>
      </CardContent>
    </Card>
  )
  return href ? <Link href={href}>{card}</Link> : card
}

function QuickAction({ href, icon: Icon, label, sub, color }: {
  href: string; icon: React.ElementType; label: string; sub: string; color: string
}) {
  const colors: Record<string, string> = {
    green: "text-green-400", orange: "text-orange-400", purple: "text-purple-400"
  }
  return (
    <Link href={href} className="flex items-center gap-3 p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors">
      <Icon size={18} className={`${colors[color]} shrink-0`} />
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-neutral-400">{sub}</p>
      </div>
    </Link>
  )
}
