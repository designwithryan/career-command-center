"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { VoiceRecorder } from "./VoiceRecorder"
import { FeedbackPanel } from "./FeedbackPanel"
import type { AiFeedback } from "@/app/prep/[id]/page"
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

interface Recording {
  id: string
  transcript: string
  aiFeedback: AiFeedback
  targetRole: string
  createdAt: Date
}

interface Props {
  question: {
    id: string
    text: string
    idealAnswer: string
    category: string
    round: string
    company: string | null
  }
  recordings: Recording[]
  nextQuestionId: string | null
}

const ROLES = ["Director of Design", "Head of Design System", "CDO / VP Design"]

export function PracticeView({ question, recordings: initialRecordings, nextQuestionId }: Props) {
  const router = useRouter()
  const [recordings, setRecordings] = useState(initialRecordings)
  const [showAnswer, setShowAnswer] = useState(false)
  const [latestFeedback, setLatestFeedback] = useState<AiFeedback | null>(
    initialRecordings[0]?.aiFeedback ?? null
  )
  const [latestTranscript, setLatestTranscript] = useState(initialRecordings[0]?.transcript ?? "")
  const [selectedRole, setSelectedRole] = useState(ROLES[0])
  const [marking, setMarking] = useState(false)
  const [showPastRecordings, setShowPastRecordings] = useState(false)

  async function handleRecordingComplete(transcript: string) {
    const res = await fetch("/api/ai/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId: question.id,
        questionText: question.text,
        idealAnswer: question.idealAnswer,
        transcript,
        targetRole: selectedRole,
      }),
    })
    const data = await res.json()
    setLatestFeedback(data.feedback)
    setLatestTranscript(transcript)
    setRecordings((prev) => [
      { id: data.recordingId, transcript, aiFeedback: data.feedback, targetRole: selectedRole, createdAt: new Date() },
      ...prev,
    ])
  }

  async function markPracticed() {
    setMarking(true)
    if (nextQuestionId) {
      router.push(`/prep/${nextQuestionId}`)
    } else {
      router.push("/prep")
    }
  }

  const practiced = recordings.length > 0

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back + progress */}
      <div className="flex items-center justify-between">
        <Link href="/prep" className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white transition-colors">
          <ArrowLeft size={15} />
          All questions
        </Link>
        {practiced && (
          <Badge variant="outline" className="border-green-700 text-green-400 text-xs flex items-center gap-1">
            <CheckCircle size={11} />
            Practiced
          </Badge>
        )}
      </div>

      {/* Question */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardContent className="p-6">
          <div className="flex gap-2 mb-4 flex-wrap">
            <Badge variant="outline" className="text-xs border-neutral-700 text-neutral-400 capitalize">
              {question.round === "hm" ? "HM" : question.round}
            </Badge>
            <Badge variant="outline" className="text-xs border-neutral-700 text-neutral-400">
              {question.category.replace("-", " ")}
            </Badge>
            {question.company && (
              <Badge variant="outline" className="text-xs border-neutral-700 text-neutral-400 capitalize">
                {question.company}
              </Badge>
            )}
          </div>
          <p className="text-lg font-medium text-white leading-relaxed">{question.text}</p>
        </CardContent>
      </Card>

      {/* Role selector */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-neutral-400 shrink-0">Coaching for:</span>
        <div className="flex gap-1.5 flex-wrap">
          {ROLES.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                selectedRole === role
                  ? "bg-green-700 border-green-700 text-white"
                  : "border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Voice recorder */}
      <VoiceRecorder onComplete={handleRecordingComplete} />

      {/* AI Feedback */}
      {latestFeedback && (
        <FeedbackPanel
          feedback={latestFeedback}
          transcript={latestTranscript}
          role={selectedRole}
        />
      )}

      {/* Show/hide ideal answer */}
      <div>
        <button
          onClick={() => setShowAnswer((v) => !v)}
          className="flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors"
        >
          {showAnswer ? <EyeOff size={15} /> : <Eye size={15} />}
          {showAnswer ? "Hide ideal answer" : "Show ideal answer"}
        </button>
        {showAnswer && (
          <Card className="mt-3 bg-neutral-800/60 border-neutral-700">
            <CardContent className="p-4">
              <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
                {question.idealAnswer}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Past recordings */}
      {recordings.length > 1 && (
        <div>
          <button
            onClick={() => setShowPastRecordings((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-400 transition-colors"
          >
            {showPastRecordings ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {recordings.length - 1} past recording{recordings.length > 2 ? "s" : ""}
          </button>
          {showPastRecordings && (
            <div className="mt-2 space-y-2">
              {recordings.slice(1).map((r) => (
                <Card key={r.id} className="bg-neutral-900/50 border-neutral-800">
                  <CardContent className="p-3">
                    <p className="text-xs text-neutral-500 mb-1">{new Date(r.createdAt).toLocaleString()} · {r.targetRole}</p>
                    <p className="text-xs text-neutral-400">{r.transcript}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
        <button
          onClick={markPracticed}
          disabled={marking}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-700 text-neutral-400 hover:text-white hover:border-neutral-500 text-sm transition-colors disabled:opacity-50"
        >
          <CheckCircle size={14} />
          Mark practiced
        </button>
        {nextQuestionId && (
          <Link
            href={`/prep/${nextQuestionId}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-700 hover:bg-green-600 text-white text-sm font-medium transition-colors"
          >
            Next question
            <ArrowRight size={14} />
          </Link>
        )}
      </div>
    </div>
  )
}
