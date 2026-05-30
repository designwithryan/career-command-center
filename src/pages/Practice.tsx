import { useState, useRef, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Mic, MicOff, Loader2, RotateCcw, CheckCircle, Sparkles } from 'lucide-react'
import allQuestions from '../data/questions.json'
import type { Question, AiFeedback } from '../types'
import { saveRecording, getRecordingsForQuestion, getTargetRole } from '../lib/storage'
import { getFeedback } from '../lib/gemini'

const ROLES = ['Director of Design', 'Head of Design System', 'CDO / VP Design']

export function Practice() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const question = (allQuestions as Question[]).find(q => q.id === id)

  const [showAnswer, setShowAnswer] = useState(false)
  const [selectedRole, setSelectedRole] = useState(getTargetRole())
  const [transcript, setTranscript] = useState('')
  const [feedback, setFeedback] = useState<AiFeedback | null>(null)
  const [status, setStatus] = useState<'idle' | 'recording' | 'processing' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [duration, setDuration] = useState(0)

  const mediaRef = useRef<MediaRecorder | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)
  const transcriptRef = useRef('')

  const pastRecordings = question ? getRecordingsForQuestion(question.id) : []

  const questions = allQuestions as Question[]
  const currentIndex = questions.findIndex(q => q.id === id)
  const nextQuestion = questions.find((q, i) => i > currentIndex && !getRecordingsForQuestion(q.id).length)

  const startRecording = useCallback(async () => {
    setErrorMsg('')
    setTranscript('')
    setFeedback(null)
    transcriptRef.current = ''

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = ((window as any).webkitSpeechRecognition ?? (window as any).SpeechRecognition) as (new () => any) | undefined

    if (!SR) {
      setErrorMsg('Speech recognition not supported in this browser. Please use Chrome or Edge.')
      setStatus('error')
      return
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setErrorMsg('Microphone access denied. Please allow microphone access.')
      setStatus('error')
      return
    }

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognitionRef.current = recognition

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let final = ''
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript + ' '
      }
      transcriptRef.current = final
      setTranscript(final)
    }

    recognition.onerror = () => {
      setErrorMsg('Speech recognition error. Please try again.')
      setStatus('error')
    }

    recognition.start()
    setStatus('recording')
    setDuration(0)
    timerRef.current = setInterval(() => setDuration(d => d + 1), 1000)
  }, [])

  const stopRecording = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current)
    recognitionRef.current?.stop()
    mediaRef.current?.stop()

    const finalTranscript = transcriptRef.current.trim()
    if (!finalTranscript) {
      setErrorMsg('No speech detected. Please try again.')
      setStatus('error')
      return
    }

    setStatus('processing')

    try {
      const result = await getFeedback(question!.text, question!.idealAnswer, finalTranscript)
      setFeedback(result)
      setTranscript(finalTranscript)
      setStatus('done')
      saveRecording({
        id: crypto.randomUUID(),
        questionId: question!.id,
        transcript: finalTranscript,
        feedback: result,
        targetRole: selectedRole,
        createdAt: new Date().toISOString(),
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to get feedback'
      setErrorMsg(msg)
      setTranscript(finalTranscript)
      setStatus('error')
      // Still save recording without feedback
      saveRecording({
        id: crypto.randomUUID(),
        questionId: question!.id,
        transcript: finalTranscript,
        feedback: null,
        targetRole: selectedRole,
        createdAt: new Date().toISOString(),
      })
    }
  }, [question, selectedRole])

  const reset = () => { setStatus('idle'); setTranscript(''); setFeedback(null); setErrorMsg('') }
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (!question) return <div className="text-neutral-400 text-center py-16">Question not found. <Link to="/prep" className="text-green-400 hover:underline">Back to prep</Link></div>

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/prep" className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white transition-colors">
          <ArrowLeft size={15} />All questions
        </Link>
        {pastRecordings.length > 0 && (
          <span className="flex items-center gap-1 text-xs border border-green-700 text-green-400 px-2 py-1 rounded-full">
            <CheckCircle size={11} />Practiced {pastRecordings.length}×
          </span>
        )}
      </div>

      {/* Question */}
      <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-xl">
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="text-xs px-2 py-1 rounded-full border border-neutral-700 text-neutral-400 capitalize">{question.round === 'hm' ? 'HM' : question.round}</span>
          <span className="text-xs px-2 py-1 rounded-full border border-neutral-700 text-neutral-400">{question.category.replace('-', ' ')}</span>
          {question.company && <span className="text-xs px-2 py-1 rounded-full border border-neutral-700 text-neutral-400 capitalize">{question.company}</span>}
        </div>
        <p className="text-lg font-medium text-white leading-relaxed">{question.text.split('\n')[0]}</p>
      </div>

      {/* Role selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-neutral-400 shrink-0">Coaching for:</span>
        {ROLES.map(role => (
          <button key={role} onClick={() => setSelectedRole(role)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${selectedRole === role ? 'bg-green-700 border-green-700 text-white' : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white'}`}>
            {role}
          </button>
        ))}
      </div>

      {/* Recorder */}
      <div className="flex flex-col items-center gap-4 p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
        {status === 'idle' && (
          <button onClick={startRecording} className="flex items-center gap-2 px-8 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white font-medium transition-colors">
            <Mic size={18} />Record your answer
          </button>
        )}
        {status === 'recording' && (
          <div className="flex flex-col items-center gap-4 w-full">
            <div className="flex items-end gap-0.5 h-10">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="w-1 bg-green-500 rounded-full animate-pulse"
                  style={{ height: `${20 + Math.sin(i * 0.5) * 15}px`, animationDelay: `${i * 60}ms`, animationDuration: `${700 + i * 30}ms` }} />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-400 font-mono">{fmt(duration)}</span>
              <button onClick={stopRecording}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-700 text-red-400 hover:bg-red-950 text-sm transition-colors">
                <MicOff size={14} />Stop
              </button>
            </div>
            {transcript && <p className="text-xs text-neutral-500 text-center max-w-sm">{transcript}</p>}
          </div>
        )}
        {status === 'processing' && (
          <div className="flex items-center gap-2 text-neutral-400 text-sm">
            <Loader2 size={16} className="animate-spin" />Getting AI feedback…
          </div>
        )}
        {status === 'done' && (
          <div className="flex items-center gap-3 text-sm text-neutral-400">
            <span>Recorded ✓</span>
            <button onClick={reset} className="flex items-center gap-1 text-neutral-500 hover:text-white transition-colors">
              <RotateCcw size={13} />Re-record
            </button>
          </div>
        )}
        {status === 'error' && (
          <div className="text-center space-y-2">
            <p className="text-sm text-red-400">{errorMsg}</p>
            <button onClick={reset} className="px-4 py-2 rounded-lg border border-neutral-700 text-sm text-neutral-400 hover:text-white transition-colors">Try again</button>
          </div>
        )}
      </div>

      {/* Feedback */}
      {feedback && (
        <div className="p-5 bg-neutral-800/60 border border-green-800/40 rounded-xl space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-green-400" />
            <span className="text-sm font-medium text-white">AI Feedback</span>
            <span className="text-xs text-neutral-500 ml-auto">for {feedback.tailoredFor}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ScoreMeter label="Clarity" score={feedback.clarityScore} />
            <ScoreMeter label="Conciseness" score={feedback.concisenessScore} />
          </div>
          {transcript && (
            <div className="bg-neutral-900/60 rounded-lg p-3">
              <p className="text-xs text-neutral-500 mb-1">Your answer</p>
              <p className="text-xs text-neutral-300 leading-relaxed">{transcript}</p>
            </div>
          )}
          <div className="space-y-2">
            <p className="text-xs text-neutral-400 font-medium uppercase tracking-wide">3 ways to improve</p>
            {feedback.suggestions.map((s, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-xs text-green-500 font-bold shrink-0 mt-0.5">{i + 1}.</span>
                <p className="text-sm text-neutral-300 leading-snug">{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No API key message */}
      {status === 'error' && errorMsg.includes('Gemini') && (
        <div className="p-4 bg-yellow-950/40 border border-yellow-800/50 rounded-xl text-sm text-yellow-300">
          Add your free Gemini API key in <Link to="/settings" className="underline">Settings</Link> to get AI feedback. Your answer was still saved.
        </div>
      )}

      {/* Show ideal answer */}
      <div>
        <button onClick={() => setShowAnswer(v => !v)}
          className="flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors">
          {showAnswer ? <EyeOff size={15} /> : <Eye size={15} />}
          {showAnswer ? 'Hide ideal answer' : 'Show ideal answer'}
        </button>
        {showAnswer && (
          <div className="mt-3 p-4 bg-neutral-800/60 border border-neutral-700 rounded-xl">
            <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{question.idealAnswer}</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
        <button onClick={() => navigate('/prep')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-700 text-neutral-400 hover:text-white hover:border-neutral-500 text-sm transition-colors">
          <CheckCircle size={14} />Done
        </button>
        {nextQuestion && (
          <Link to={`/prep/${nextQuestion.id}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-700 hover:bg-green-600 text-white text-sm font-medium transition-colors">
            Next question<ArrowRight size={14} />
          </Link>
        )}
      </div>
    </div>
  )
}

function ScoreMeter({ label, score }: { label: string; score: number }) {
  const color = score >= 8 ? 'bg-green-500' : score >= 5 ? 'bg-yellow-500' : 'bg-red-500'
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
