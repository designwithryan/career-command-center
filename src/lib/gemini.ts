import type { AiFeedback } from '../types'
import { getGeminiKey, getTargetRole } from './storage'

const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'

export async function getFeedback(
  questionText: string,
  idealAnswer: string,
  transcript: string
): Promise<AiFeedback> {
  const key = getGeminiKey()
  const role = getTargetRole()

  if (!key) throw new Error('No Gemini API key set. Please add it in Settings.')

  const prompt = `You are a senior executive coach helping a design leader prepare for job interviews.

The candidate is Ryan Mohammad, targeting **${role}** roles in Germany/EU.

**Interview question:**
${questionText}

**Ideal answer framework:**
${idealAnswer}

**Ryan's recorded answer:**
${transcript}

Return ONLY a JSON object:
{
  "clarityScore": <1-10>,
  "concisenessScore": <1-10>,
  "suggestions": ["<specific suggestion 1>", "<specific suggestion 2>", "<specific suggestion 3>"],
  "tailoredFor": "${role}"
}

Rules: exactly 3 suggestions, specific and actionable, reference his actual words.`

  const res = await fetch(`${API_URL}?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? 'Gemini API error')
  }

  const data = await res.json()
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  const cleaned = raw.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
  const feedback = JSON.parse(cleaned) as AiFeedback

  // Ensure exactly 3 suggestions
  while (feedback.suggestions.length < 3)
    feedback.suggestions.push('Practice delivering this under 2 minutes with a strong opening.')
  feedback.suggestions = feedback.suggestions.slice(0, 3)

  return feedback
}
