import { db } from "@/lib/db"
import { QuestionCard } from "@/components/prep/QuestionCard"
import { PrepFilters } from "@/components/prep/PrepFilters"
import { Badge } from "@/components/ui/badge"
import { BrainCircuit } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function PrepPage({
  searchParams,
}: {
  searchParams: Promise<{ round?: string; category?: string; company?: string }>
}) {
  const params = await searchParams
  const { round, category, company } = params

  const where: Record<string, unknown> = {}
  if (round) where.round = round
  if (category) where.category = category
  if (company) where.company = company === "general" ? null : company

  const [questions, totalPracticed, scheduledRounds] = await Promise.all([
    db.question.findMany({
      where,
      include: { recordings: { orderBy: { createdAt: "desc" }, take: 1 } },
      orderBy: { createdAt: "asc" },
    }),
    db.recording.count({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
    }),
    db.interviewRound.findMany({
      where: { status: "scheduled", scheduledAt: { gte: new Date() } },
      include: { application: { include: { job: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
  ])

  const practicedIds = new Set(
    questions.filter((q) => q.recordings.length > 0).map((q) => q.id)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BrainCircuit size={22} className="text-green-400" />
            Interview Prep
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            {questions.length} questions · {practicedIds.size} practiced · {totalPracticed} sessions this week
          </p>
        </div>
        <Badge variant="outline" className="border-green-700 text-green-400 text-xs">
          {totalPracticed} this week
        </Badge>
      </div>

      {/* Company-specific sessions from scheduled interviews */}
      {scheduledRounds.length > 0 && !round && !category && !company && (
        <section>
          <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2">
            Upcoming Interview Prep
          </h2>
          <div className="space-y-2">
            {scheduledRounds.map((r) => {
              const daysUntil = Math.ceil(
                (new Date(r.scheduledAt!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              )
              return (
                <a
                  key={r.id}
                  href={`/prep?round=${r.type}`}
                  className="flex items-center justify-between p-3 bg-purple-950/40 border border-purple-800/50 rounded-xl hover:border-purple-600 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {r.application.job.company} — Round {r.roundNumber}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {r.type.charAt(0).toUpperCase() + r.type.slice(1)} interview · Practice {r.type} questions
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs shrink-0 ${daysUntil <= 2 ? "border-orange-500 text-orange-400" : "border-purple-500 text-purple-400"}`}
                  >
                    {daysUntil === 0 ? "Today!" : daysUntil === 1 ? "Tomorrow" : `${daysUntil}d away`}
                  </Badge>
                </a>
              )
            })}
          </div>
        </section>
      )}

      <PrepFilters active={{ round, category, company }} />

      {questions.length === 0 ? (
        <div className="text-center py-16 text-neutral-500">
          <BrainCircuit size={32} className="mx-auto mb-3 opacity-30" />
          <p>No questions match this filter.</p>
          <a href="/prep" className="text-green-400 text-sm mt-2 inline-block hover:underline">
            Clear filters
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <QuestionCard
              key={q.id}
              id={q.id}
              text={q.text}
              category={q.category}
              round={q.round}
              company={q.company}
              practiced={practicedIds.has(q.id)}
              lastPracticed={q.recordings[0]?.createdAt ?? null}
            />
          ))}
        </div>
      )}
    </div>
  )
}
