"use client"

import { useState, useRef, useCallback } from "react"
import { Mic, MicOff, Loader2, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  onComplete: (transcript: string) => Promise<void>
}

type Status = "idle" | "recording" | "transcribing" | "done" | "error"

export function VoiceRecorder({ onComplete }: Props) {
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")
  const [duration, setDuration] = useState(0)
  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startRecording = useCallback(async () => {
    setError("")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      mediaRef.current = recorder

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setStatus("transcribing")
        const blob = new Blob(chunksRef.current, { type: "audio/webm" })
        try {
          const formData = new FormData()
          formData.append("audio", blob, "recording.webm")
          const res = await fetch("/api/recordings/transcribe", { method: "POST", body: formData })
          if (!res.ok) throw new Error("Transcription failed")
          const { transcript } = await res.json()
          setStatus("done")
          await onComplete(transcript)
        } catch {
          setError("Transcription failed. Please try again.")
          setStatus("error")
        }
      }

      recorder.start(500)
      setStatus("recording")
      setDuration(0)
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000)
    } catch {
      setError("Microphone access denied. Please allow microphone access and try again.")
      setStatus("error")
    }
  }, [onComplete])

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    mediaRef.current?.stop()
  }, [])

  const reset = useCallback(() => {
    setStatus("idle")
    setError("")
    setDuration(0)
  }, [])

  const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
      {status === "idle" && (
        <Button
          onClick={startRecording}
          size="lg"
          className="bg-green-700 hover:bg-green-600 text-white gap-2 px-8"
        >
          <Mic size={18} />
          Record your answer
        </Button>
      )}

      {status === "recording" && (
        <div className="flex flex-col items-center gap-4 w-full">
          {/* Waveform animation */}
          <div className="flex items-center gap-1 h-10">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="w-1 bg-green-500 rounded-full animate-pulse"
                style={{
                  height: `${Math.random() * 60 + 10}%`,
                  animationDelay: `${i * 50}ms`,
                  animationDuration: `${600 + Math.random() * 400}ms`,
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-400 font-mono">{formatDuration(duration)}</span>
            <Button
              onClick={stopRecording}
              variant="outline"
              size="sm"
              className="border-red-700 text-red-400 hover:bg-red-950 hover:text-red-300 gap-1.5"
            >
              <MicOff size={14} />
              Stop recording
            </Button>
          </div>
        </div>
      )}

      {status === "transcribing" && (
        <div className="flex items-center gap-2 text-neutral-400 text-sm">
          <Loader2 size={16} className="animate-spin" />
          Transcribing your answer…
        </div>
      )}

      {status === "done" && (
        <div className="flex items-center gap-3 text-sm text-neutral-400">
          <span>Answer recorded</span>
          <button onClick={reset} className="flex items-center gap-1 text-neutral-500 hover:text-white transition-colors">
            <RotateCcw size={13} />
            Re-record
          </button>
        </div>
      )}

      {status === "error" && (
        <div className="text-center space-y-2">
          <p className="text-sm text-red-400">{error}</p>
          <Button onClick={reset} variant="outline" size="sm" className="border-neutral-700">
            Try again
          </Button>
        </div>
      )}
    </div>
  )
}
