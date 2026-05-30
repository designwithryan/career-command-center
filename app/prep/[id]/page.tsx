import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { PracticeView } from "@/components/prep/PracticeView"

export const dynamic = "force-dynamic"

export default async function PracticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const question = await db.question.findUnique({
    where: { id },
    include: { recordings: { orderBy: { createdAt: "desc" }, take: 5 } },
  })

  if (!question) notFound()

  // Find next unpracticed question
  const nextQuestion = await db.question.findFirst({
    where: {
      id: { not: id },
      round: question.round,
      recordings: { none: {} },
    },
  })

  return (
    <PracticeView
      question={{
        id: question.id,
        text: question.text,
        idealAnswer: question.idealAnswer,
        category: question.category,
        round: question.round,
        company: question.company,
      }}
      recordings={question.recordings.map((r) => ({
        id: r.id,
        transcript: r.transcript,
        aiFeedback: JSON.parse(r.aiFeedback) as AiFeedback,
        targetRole: r.targetRole,
        createdAt: r.createdAt,
      }))}
      nextQuestionId={nextQuestion?.id ?? null}
    />
  )
}

export interface AiFeedback {
  clarityScore: number
  concisenessScore: number
  suggestions: string[]
  tailoredFor: string
}
