import type { Recording, JobListing, Application } from '../types'

const KEYS = {
  recordings: 'ccc_recordings',
  jobs: 'ccc_jobs',
  applications: 'ccc_applications',
  geminiKey: 'ccc_gemini_key',
  targetRole: 'ccc_target_role',
}

function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function set<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Recordings
export function getRecordings(): Recording[] { return get(KEYS.recordings, []) }
export function saveRecording(r: Recording) {
  const all = getRecordings()
  set(KEYS.recordings, [r, ...all])
}
export function getRecordingsForQuestion(questionId: string): Recording[] {
  return getRecordings().filter(r => r.questionId === questionId)
}
export function getPracticedQuestionIds(): Set<string> {
  return new Set(getRecordings().map(r => r.questionId))
}
export function getRecentRecordingCount(days = 7): number {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  return getRecordings().filter(r => new Date(r.createdAt).getTime() > cutoff).length
}

// Jobs
export function getJobs(): JobListing[] { return get(KEYS.jobs, []) }
export function saveJob(job: JobListing) {
  const all = getJobs().filter(j => j.id !== job.id)
  set(KEYS.jobs, [job, ...all])
}
export function updateJobStatus(id: string, status: JobListing['status']) {
  set(KEYS.jobs, getJobs().map(j => j.id === id ? { ...j, status } : j))
}
export function deleteJob(id: string) {
  set(KEYS.jobs, getJobs().filter(j => j.id !== id))
}

// Applications
export function getApplications(): Application[] { return get(KEYS.applications, []) }
export function saveApplication(app: Application) {
  const all = getApplications().filter(a => a.id !== app.id)
  set(KEYS.applications, [app, ...all])
}
export function updateApplication(id: string, patch: Partial<Application>) {
  set(KEYS.applications, getApplications().map(a => a.id === id ? { ...a, ...patch } : a))
}
export function getApplication(id: string): Application | null {
  return getApplications().find(a => a.id === id) ?? null
}
export function deleteApplication(id: string) {
  set(KEYS.applications, getApplications().filter(a => a.id !== id))
}

// Settings
export function getGeminiKey(): string { return get(KEYS.geminiKey, '') }
export function setGeminiKey(key: string) { set(KEYS.geminiKey, key) }
export function getTargetRole(): string { return get(KEYS.targetRole, 'Director of Design') }
export function setTargetRole(role: string) { set(KEYS.targetRole, role) }
