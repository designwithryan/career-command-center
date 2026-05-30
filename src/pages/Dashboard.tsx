import { Link } from 'react-router-dom'
import { BrainCircuit, Briefcase, Kanban, TrendingUp, Flame } from 'lucide-react'
import { getRecentRecordingCount, getPracticedQuestionIds, getApplications, getJobs } from '../lib/storage'
import questions from '../data/questions.json'

export function Dashboard() {
  const practiced = getPracticedQuestionIds().size
  const practiceCount = getRecentRecordingCount(7)
  const apps = getApplications()
  const activeApps = apps.filter(a => ['preparing','applied','interviewing'].includes(a.status)).length
  const interviewing = apps.filter(a => a.status === 'interviewing').length
  const newJobs = getJobs().filter(j => j.status === 'new').length
  const lowPractice = practiceCount < 5

  const upcomingRounds = apps
    .filter(a => a.status === 'interviewing')
    .flatMap(a => a.rounds
      .filter(r => r.status === 'scheduled' && r.scheduledAt)
      .map(r => ({ ...r, company: a.company, appId: a.id }))
    )
    .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
    .slice(0, 3)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Good morning, Ryan</h1>
        <p className="text-neutral-400 text-sm mt-1">Here's your job search at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Active Applications" value={activeApps} color="blue" icon={Briefcase} />
        <StatCard label="In Interview" value={interviewing} color="purple" icon={TrendingUp} />
        <StatCard label="New Jobs" value={newJobs} color="orange" icon={Flame} href="/jobs" />
        <StatCard label="Practiced (7d)" value={practiceCount} color="green" icon={BrainCircuit} href="/prep" />
      </div>

      {upcomingRounds.length > 0 && (
        <section>
          <p className="text-xs text-neutral-400 uppercase tracking-wider font-medium mb-3">Upcoming Interviews</p>
          <div className="space-y-2">
            {upcomingRounds.map(r => {
              const days = Math.ceil((new Date(r.scheduledAt!).getTime() - Date.now()) / 86400000)
              return (
                <Link key={r.id} to={`/tracker`}
                  className="flex items-center justify-between p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors">
                  <div>
                    <p className="font-medium text-sm">{r.company}</p>
                    <p className="text-neutral-400 text-xs">Round {r.roundNumber} · {r.type}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border ${days <= 2 ? 'border-orange-600 text-orange-400' : 'border-purple-600 text-purple-400'}`}>
                    {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
                  </span>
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
              <p className="text-neutral-400 text-xs">{practiceCount} sessions this week · {practiced}/{questions.length} questions practiced</p>
            </div>
          </div>
          <Link to="/prep" className="shrink-0 px-3 py-1.5 rounded-lg bg-green-700 hover:bg-green-600 text-white text-sm font-medium transition-colors">
            Start now
          </Link>
        </div>
      )}

      <section>
        <p className="text-xs text-neutral-400 uppercase tracking-wider font-medium mb-3">Quick Actions</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <QuickAction to="/prep" icon={BrainCircuit} label="Practice questions" sub={`${questions.length} questions in bank`} color="green" />
          <QuickAction to="/jobs" icon={Briefcase} label="Review jobs" sub={newJobs > 0 ? `${newJobs} new` : 'Add job listings'} color="orange" />
          <QuickAction to="/tracker" icon={Kanban} label="View pipeline" sub={`${activeApps} active applications`} color="purple" />
        </div>
      </section>
    </div>
  )
}

function StatCard({ label, value, color, icon: Icon, href }: { label: string; value: number; color: string; icon: React.ElementType; href?: string }) {
  const c: Record<string, string> = { blue: 'text-blue-400', purple: 'text-purple-400', orange: 'text-orange-400', green: 'text-green-400' }
  const card = (
    <div className="bg-neutral-900 border border-neutral-800 hover:border-neutral-600 transition-colors rounded-xl p-4 cursor-pointer">
      <div className="flex items-center gap-2 text-xs text-neutral-400 mb-3">
        <Icon size={13} className={c[color]} />{label}
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  )
  return href ? <Link to={href}>{card}</Link> : card
}

function QuickAction({ to, icon: Icon, label, sub, color }: { to: string; icon: React.ElementType; label: string; sub: string; color: string }) {
  const c: Record<string, string> = { green: 'text-green-400', orange: 'text-orange-400', purple: 'text-purple-400' }
  return (
    <Link to={to} className="flex items-center gap-3 p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors">
      <Icon size={18} className={`${c[color]} shrink-0`} />
      <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-neutral-400">{sub}</p></div>
    </Link>
  )
}
