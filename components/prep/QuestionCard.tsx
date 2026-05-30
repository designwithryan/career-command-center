import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, ChevronRight, Clock } from "lucide-react"

interface Props {
  id: string
  text: string
  category: string
  round: string
  company: string | null
  practiced: boolean
  lastPracticed: Date | null
}

const categoryColors: Record<string, string> = {
  leadership: "border-purple-700 text-purple-400",
  "design-systems": "border-blue-700 text-blue-400",
  "team-building": "border-cyan-700 text-cyan-400",
  ai: "border-pink-700 text-pink-400",
  product: "border-yellow-700 text-yellow-400",
  intro: "border-green-700 text-green-400",
  general: "border-neutral-600 text-neutral-400",
  logistics: "border-neutral-600 text-neutral-400",
}

const roundLabels: Record<string, string> = {
  recruiter: "Recruiter",
  hm: "HM",
  team: "Team",
  executive: "Executive",
  any: "Any",
}

export function QuestionCard({ id, text, category, round, company, practiced, lastPracticed }: Props) {
  const displayText = text.length > 120 ? text.slice(0, 120) + "…" : text

  return (
    <Link
      href={`/prep/${id}`}
      className={`flex items-start justify-between p-4 rounded-xl border transition-colors group ${
        practiced
          ? "bg-neutral-900/60 border-neutral-800 hover:border-neutral-600"
          : "bg-neutral-900 border-neutral-800 hover:border-green-700/50"
      }`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        {practiced ? (
          <CheckCircle size={16} className="text-green-500 shrink-0 mt-0.5" />
        ) : (
          <div className="w-4 h-4 rounded-full border-2 border-neutral-600 shrink-0 mt-0.5" />
        )}
        <div className="min-w-0">
          <p className="text-sm text-neutral-200 leading-snug">{displayText}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="outline" className={`text-xs ${categoryColors[category] ?? "border-neutral-600 text-neutral-400"}`}>
              {category.replace("-", " ")}
            </Badge>
            <Badge variant="outline" className="text-xs border-neutral-700 text-neutral-500">
              {roundLabels[round] ?? round}
            </Badge>
            {company && (
              <Badge variant="outline" className="text-xs border-neutral-700 text-neutral-500 capitalize">
                {company}
              </Badge>
            )}
            {practiced && lastPracticed && (
              <span className="flex items-center gap-1 text-xs text-neutral-500">
                <Clock size={10} />
                {new Date(lastPracticed).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>
      <ChevronRight size={16} className="text-neutral-600 group-hover:text-neutral-400 shrink-0 mt-0.5 ml-2 transition-colors" />
    </Link>
  )
}
