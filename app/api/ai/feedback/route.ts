import { NextRequest, NextResponse } from "next/server"
import Anthropic from "@anthropic-ai/sdk"
import { db } from "@/lib/db"

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const { questionId, questionText, idealAnswer, transcript, targetRole } = await req.json()

  if (!transcript || !questionId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  try {
    const message = await client.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: `You are a senior executive coach helping a design leader prepare for job interviews.

The candidate is Ryan Mohammad, a Design Lead with 13+ years experience targeting **${targetRole}** roles in Germany/EU.

**Interview question:**
${questionText}

**Ideal answer framework:**
${idealAnswer}

**Ryan's recorded answer (transcript):**
${transcript}

Evaluate his answer and return ONLY a JSON object with this exact structure:
{
  "clarityScore": <number 1-10>,
  "concisenessScore": <number 1-10>,
  "suggestions": [
    "<specific actionable suggestion 1>",
    "<specific actionable suggestion 2>",
    "<specific actionable suggestion 3>"
  ],
  "tailoredFor": "${targetRole}"
}

Rules:
- Exactly 3 suggestions — no more, no less
- Each suggestion must be specific and actionable, referencing his actual words or missing elements
- Consider what a ${targetRole} interviewer would expect specifically
- Be direct and coaching-focused, not generic
- Return valid JSON only, no markdown wrapping`,
        },
      ],
    })

    const raw = message.content[0].type === "text" ? message.content[0].text : ""
    const feedback = JSON.parse(raw.replace(/```json?\n?/g, "").replace(/```/g, "").trim())

    // Ensure exactly 3 suggestions
    if (!Array.isArray(feedback.suggestions) || feedback.suggestions.length !== 3) {
      feedback.suggestions = (feedback.suggestions ?? []).slice(0, 3)
      while (feedback.suggestions.length < 3) {
        feedback.suggestions.push("Practice delivering this answer in under 2 minutes with a clear opening hook.")
      }
    }

    const recording = await db.recording.create({
      data: {
        questionId,
        transcript,
        aiFeedback: JSON.stringify(feedback),
        targetRole,
      },
    })

    return NextResponse.json({ feedback, recordingId: recording.id })
  } catch (err) {
    console.error("Feedback API error:", err)
    return NextResponse.json({ error: "Failed to generate feedback. Please try again." }, { status: 500 })
  }
}
