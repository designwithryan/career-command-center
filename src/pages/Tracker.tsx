import { useState } from 'react'
import { Kanban, Plus, ChevronRight, Calendar, X, CheckCircle, Clock } from 'lucide-react'
import { getApplications, saveApplication, deleteApplication } from '../lib/storage'
import type { Application, InterviewRound } from '../types'

const COLUMNS: { status: Application['status']; label: string; color: string }[] = [
  { status: 'preparing', label: 'Preparing', color: 'text-yellow-400' },
  { status: 'applied', label: 'Applied', color: 'text-blue-400' },
  { status: 'interviewing', label: 'Interviewing', color: 'text-purple-400' },
  { status: 'offer', label: 'Offer', color: 'text-green-400' },
  { status: 'rejected', label: 'Rejected', color: 'text-red-400' },
  { status: 'withdrawn', label: 'Withdrawn', color: 'text-neutral-500' },
]

const ROUND_TYPES: InterviewRound['type'][] = ['recruiter', 'hm', 'team', 'executive']

const REJECTION_REASONS = ['Overqualified', 'Underqualified', 'Culture fit', 'Salary mismatch', 'Position filled internally', 'No feedback given', 'Other']

export function Tracker() {
  const [apps, setApps] = useState<Application[]>(getApplications)
  const [selected, setSelected] = useState<Application | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ company: '', role: '', notes: '' })

  const reload = () => {
    const updated = getApplications()
    setApps(updated)
    if (selected) setSelected(updated.find(a => a.id === selected.id) ?? null)
  }

  const createApp = () => {
    if (!form.company.trim() || !form.role.trim()) return
    const app: Application = {
      id: crypto.randomUUID(),
      jobId: '',
      company: form.company.trim(),
      role: form.role.trim(),
      status: 'preparing',
      appliedAt: null,
      notes: form.notes,
      rounds: [],
      rejectionStage: null,
      rejectionReason: null,
      createdAt: new Date().toISOString(),
    }
    saveApplication(app)
    setForm({ company: '', role: '', notes: '' })
    setShowNew(false)
    reload()
  }

  const moveStatus = (app: Application, status: Application['status']) => {
    const updated = { ...app, status, appliedAt: status === 'applied' && !app.appliedAt ? new Date().toISOString() : app.appliedAt }
    saveApplication(updated)
    reload()
  }

  const addRound = (app: Application) => {
    const round: InterviewRound = {
      id: crypto.randomUUID(),
      roundNumber: app.rounds.length + 1,
      type: 'recruiter',
      status: 'pending',
      scheduledAt: null,
      notes: '',
    }
    saveApplication({ ...app, rounds: [...app.rounds, round] })
    reload()
  }

  const updateRound = (app: Application, roundId: string, patch: Partial<InterviewRound>) => {
    saveApplication({ ...app, rounds: app.rounds.map(r => r.id === roundId ? { ...r, ...patch } : r) })
    reload()
  }

  const saveNote = (app: Application, notes: string) => {
    saveApplication({ ...app, notes })
    reload()
  }

  const setRejectionReason = (app: Application, reason: string) => {
    saveApplication({ ...app, rejectionReason: reason })
    reload()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Kanban size={22} className="text-purple-400" />Pipeline
          </h1>
          <p className="text-neutral-400 text-sm mt-1">{apps.length} applications</p>
        </div>
        <button onClick={() => setShowNew(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-sm font-medium transition-colors">
          <Plus size={15} />Add application
        </button>
      </div>

      {/* Kanban board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3 min-w-max">
          {COLUMNS.map(col => {
            const colApps = apps.filter(a => a.status === col.status)
            return (
              <div key={col.status} className="w-64 shrink-0">
                <div className="flex items-center gap-2 mb-2 px-1">
                  <span className={`text-xs font-medium ${col.color}`}>{col.label}</span>
                  <span className="text-xs text-neutral-600 ml-auto">{colApps.length}</span>
                </div>
                <div className="space-y-2">
                  {colApps.map(app => (
                    <AppCard key={app.id} app={app} onClick={() => setSelected(app)} />
                  ))}
                  {colApps.length === 0 && (
                    <div className="h-16 rounded-xl border border-dashed border-neutral-800 flex items-center justify-center">
                      <span className="text-xs text-neutral-700">Empty</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Application detail panel */}
      {selected && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setSelected(null)}>
          <div className="bg-neutral-900 border border-neutral-700 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-neutral-800 sticky top-0 bg-neutral-900">
              <div>
                <h2 className="font-semibold text-white">{selected.company}</h2>
                <p className="text-xs text-neutral-400">{selected.role}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-neutral-400 hover:text-white"><X size={18} /></button>
            </div>

            <div className="p-5 space-y-6">
              {/* Move status */}
              <div className="space-y-2">
                <p className="text-xs text-neutral-400 uppercase tracking-wide font-medium">Move to</p>
                <div className="flex flex-wrap gap-2">
                  {COLUMNS.filter(c => c.status !== selected.status).map(col => (
                    <button key={col.status} onClick={() => moveStatus(selected, col.status)}
                      className="text-xs px-3 py-1 rounded-full border border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white transition-colors">
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rejection reason */}
              {selected.status === 'rejected' && (
                <div className="space-y-2">
                  <p className="text-xs text-neutral-400 uppercase tracking-wide font-medium">Rejection reason</p>
                  <div className="flex flex-wrap gap-2">
                    {REJECTION_REASONS.map(r => (
                      <button key={r} onClick={() => setRejectionReason(selected, r)}
                        className={`text-xs px-3 py-1 rounded-full border transition-colors ${selected.rejectionReason === r ? 'bg-red-800 border-red-700 text-white' : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white'}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Interview rounds */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-neutral-400 uppercase tracking-wide font-medium">Interview rounds</p>
                  <button onClick={() => addRound(selected)}
                    className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors">
                    <Plus size={11} />Add round
                  </button>
                </div>
                {selected.rounds.length === 0 && (
                  <p className="text-xs text-neutral-600">No rounds yet.</p>
                )}
                {selected.rounds.map(round => (
                  <RoundRow key={round.id} round={round} onUpdate={patch => updateRound(selected, round.id, patch)} />
                ))}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <p className="text-xs text-neutral-400 uppercase tracking-wide font-medium">Notes</p>
                <textarea
                  defaultValue={selected.notes}
                  onBlur={e => saveNote(selected, e.target.value)}
                  placeholder="Add notes about this application…"
                  rows={4}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-purple-600 resize-none" />
              </div>

              {/* Dates */}
              <div className="text-xs text-neutral-500 space-y-1">
                <p>Added: {new Date(selected.createdAt).toLocaleDateString()}</p>
                {selected.appliedAt && <p>Applied: {new Date(selected.appliedAt).toLocaleDateString()}</p>}
              </div>

              <button onClick={() => { deleteApplication(selected.id); setSelected(null); reload() }}
                className="w-full text-xs py-2 rounded-lg border border-red-900 text-red-500 hover:bg-red-950 transition-colors">
                Delete application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New application modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-neutral-800">
              <h2 className="font-semibold text-white">Add application</h2>
              <button onClick={() => setShowNew(false)} className="text-neutral-400 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Company *</label>
                <input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                  placeholder="Acme GmbH"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-purple-600" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Role *</label>
                <input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  placeholder="Head of Design"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-purple-600" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Notes (optional)</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Referral from…"
                  rows={2}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-purple-600 resize-none" />
              </div>
              <div className="flex gap-2">
                <button onClick={createApp}
                  className="flex-1 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-sm font-medium transition-colors">
                  Add
                </button>
                <button onClick={() => setShowNew(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-700 text-neutral-400 hover:text-white text-sm transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AppCard({ app, onClick }: { app: Application; onClick: () => void }) {
  const nextRound = app.rounds.find(r => r.status === 'scheduled' && r.scheduledAt)
  const daysUntil = nextRound ? Math.ceil((new Date(nextRound.scheduledAt!).getTime() - Date.now()) / 86400000) : null
  const urgent = daysUntil !== null && daysUntil <= 3

  return (
    <button onClick={onClick}
      className="w-full text-left p-3 bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-xl transition-colors group">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-white truncate">{app.company}</p>
          <p className="text-xs text-neutral-400 truncate mt-0.5">{app.role}</p>
        </div>
        <ChevronRight size={13} className="text-neutral-600 group-hover:text-neutral-400 shrink-0 mt-0.5 transition-colors" />
      </div>
      {app.rounds.length > 0 && (
        <div className="flex items-center gap-1 mt-2">
          {app.rounds.map(r => (
            <RoundDot key={r.id} round={r} />
          ))}
        </div>
      )}
      {urgent && daysUntil !== null && (
        <div className="flex items-center gap-1 mt-2">
          <Calendar size={10} className="text-orange-400" />
          <span className="text-xs text-orange-400">
            {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `R${nextRound?.roundNumber} in ${daysUntil}d`}
          </span>
        </div>
      )}
    </button>
  )
}

function RoundDot({ round }: { round: InterviewRound }) {
  const icons: Record<string, string> = { pending: '○', scheduled: '→', completed: '✓', 'waiting-feedback': '?' }
  const colors: Record<string, string> = { pending: 'text-neutral-600', scheduled: 'text-purple-400', completed: 'text-green-400', 'waiting-feedback': 'text-yellow-400' }
  return <span className={`text-xs ${colors[round.status]}`} title={`R${round.roundNumber} ${round.type}`}>{icons[round.status]}</span>
}

function RoundRow({ round, onUpdate }: { round: InterviewRound; onUpdate: (patch: Partial<InterviewRound>) => void }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-neutral-800/50 rounded-lg">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-xs font-medium text-neutral-300 shrink-0">R{round.roundNumber}</span>
        <select value={round.type} onChange={e => onUpdate({ type: e.target.value as InterviewRound['type'] })}
          className="bg-transparent text-xs text-neutral-400 focus:outline-none">
          {ROUND_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <select value={round.status} onChange={e => onUpdate({ status: e.target.value as InterviewRound['status'] })}
        className="bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-xs text-neutral-300 focus:outline-none">
        <option value="pending">Pending</option>
        <option value="scheduled">Scheduled</option>
        <option value="completed">Completed</option>
        <option value="waiting-feedback">Waiting</option>
      </select>
      {round.status === 'scheduled' && (
        <input type="date" value={round.scheduledAt?.split('T')[0] ?? ''}
          onChange={e => onUpdate({ scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
          className="bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-xs text-neutral-300 focus:outline-none" />
      )}
      {round.status === 'completed' && <CheckCircle size={13} className="text-green-500 shrink-0" />}
      {round.status === 'pending' && <Clock size={13} className="text-neutral-600 shrink-0" />}
    </div>
  )
}
