import { NextRequest, NextResponse } from "next/server"
import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const audio = formData.get("audio") as File | null

  if (!audio) {
    return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
  }

  try {
    // Convert audio to base64 for Claude
    const buffer = await audio.arrayBuffer()
    const base64 = Buffer.from(buffer).toString("base64")

    // Use Claude's audio transcription
    const message = await client.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: audio.type as "audio/webm" | "audio/mp4" | "audio/wav",
                data: base64,
              },
            } as unknown as Anthropic.TextBlockParam,
            {
              type: "text",
              text: "Please transcribe this audio recording exactly as spoken. Return only the transcription text, nothing else.",
            },
          ],
        },
      ],
    })

    const transcript = message.content[0].type === "text" ? message.content[0].text.trim() : ""
    return NextResponse.json({ transcript })
  } catch (err) {
    console.error("Transcription error:", err)
    // Fallback: return empty transcript so user can type manually
    return NextResponse.json(
      { transcript: "[Transcription unavailable — please type your answer summary]", error: true },
      { status: 200 }
    )
  }
}
