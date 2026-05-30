import { Card, CardContent } from "@/components/ui/card"
import { Sparkles, MessageSquare } from "lucide-react"
import type { AiFeedback } from "@/app/prep/[id]/page"

export function FeedbackPanel({ feedback, transcript, role }: {
  feedback: AiFeedback
  transcript: string
  role: string
}) {
  return (
    <Card className="bg-neutral-800/60 border-green-800/40">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-green-400" />
          <span className="text-sm font-medium text-white">AI Feedback</span>
          <span className="text-xs text-neutral-500 ml-auto">Tailored for {role}</span>
        </div>

        {/* Scores */}
        <div className="grid grid-cols-2 gap-3">
          <ScoreMeter label="Clarity" score={feedback.clarityScore} />
          <ScoreMeter label="Conciseness" score={feedback.concisenessScore} />
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="bg-neutral-900/60 rounded-lg p-3">
            <p className="text-xs text-neutral-500 mb-1 flex items-center gap-1">
              <MessageSquare size={11} />
              Your answer
            </p>
            <p className="text-xs text-neutral-300 leading-relaxed">{transcript}</p>
          </div>
        )}

        {/* Suggestions */}
        <div className="space-y-2">
          <p className="text-xs text-neutral-400 font-medium uppercase tracking-wide">3 ways to improve</p>
          {feedback.suggestions.map((s, i) => (
            <div key={i} className="flex gap-2">
              <span className="text-xs text-green-500 font-bold shrink-0 mt-0.5">{i + 1}.</span>
              <p className="text-sm text-neutral-300 leading-snug">{s}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ScoreMeter({ label, score }: { label: string; score: number }) {
  const color = score >= 8 ? "bg-green-500" : score >= 5 ? "bg-yellow-500" : "bg-red-500"
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between">
        <span className="text-xs text-neutral-400">{label}</span>
        <span className="text-xs font-medium text-white">{score}/10</span>
      </div>
      <div className="h-1.5 bg-neutral-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${score * 10}%` }} />
      </div>
    </div>
  )
}
