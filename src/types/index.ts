export interface Question {
  id: string
  text: string
  idealAnswer: string
  category: string
  round: string
  company: string | null
  tags: string[]
}

export interface Recording {
  id: string
  questionId: string
  transcript: string
  feedback: AiFeedback | null
  targetRole: string
  createdAt: string
}

export interface AiFeedback {
  clarityScore: number
  concisenessScore: number
  suggestions: string[]
  tailoredFor: string
}

export interface JobListing {
  id: string
  title: string
  company: string
  location: string
  description: string
  source: string
  sourceUrl: string
  matchNotes: string
  status: 'new' | 'pursuing' | 'skipped'
  addedAt: string
}

export interface Application {
  id: string
  jobId: string
  company: string
  role: string
  status: 'preparing' | 'applied' | 'interviewing' | 'offer' | 'rejected' | 'withdrawn'
  appliedAt: string | null
  notes: string
  rounds: InterviewRound[]
  rejectionStage: string | null
  rejectionReason: string | null
  createdAt: string
}

export interface InterviewRound {
  id: string
  roundNumber: number
  type: 'recruiter' | 'hm' | 'team' | 'executive'
  status: 'pending' | 'scheduled' | 'completed' | 'waiting-feedback'
  scheduledAt: string | null
  notes: string
}
