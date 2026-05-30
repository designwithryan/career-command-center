import { useState } from 'react'
import { Briefcase, Plus, ExternalLink, ChevronRight, Trash2, X } from 'lucide-react'
import { getJobs, saveJob, deleteJob } from '../lib/storage'
import type { JobListing } from '../types'

const STATUS_COLORS: Record<string, string> = {
  new: 'border-green-700 text-green-400',
  pursuing: 'border-blue-700 text-blue-400',
  skipped: 'border-neutral-700 text-neutral-500',
}

const SOURCES = ['LinkedIn', 'XING', 'StepStone', 'Indeed', 'Company website', 'Referral', 'Other']

export function Jobs() {
  const [jobs, setJobs] = useState<JobListing[]>(getJobs)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<'' | 'new' | 'pursuing' | 'skipped'>('')
  const [form, setForm] = useState({
    title: '', company: '', location: '', description: '', source: 'LinkedIn', sourceUrl: '', matchNotes: '',
  })

  const reload = () => setJobs(getJobs())

  const submit = () => {
    if (!form.title.trim() || !form.company.trim()) return
    saveJob({
      id: crypto.randomUUID(),
      ...form,
      status: 'new',
      addedAt: new Date().toISOString(),
    })
    setForm({ title: '', company: '', location: '', description: '', source: 'LinkedIn', sourceUrl: '', matchNotes: '' })
    setShowForm(false)
    reload()
  }

  const updateStatus = (id: string, status: JobListing['status']) => {
    const all = getJobs()
    const job = all.find(j => j.id === id)
    if (!job) return
    saveJob({ ...job, status })
    reload()
  }

  const remove = (id: string) => {
    deleteJob(id)
    reload()
  }

  const filtered = filter ? jobs.filter(j => j.status === filter) : jobs
  const counts = { new: jobs.filter(j => j.status === 'new').length, pursuing: jobs.filter(j => j.status === 'pursuing').length, skipped: jobs.filter(j => j.status === 'skipped').length }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase size={22} className="text-orange-400" />Job Board
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            {jobs.length} jobs · {counts.new} new · {counts.pursuing} pursuing
          </p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-700 hover:bg-orange-600 text-white text-sm font-medium transition-colors">
          <Plus size={15} />Add job
        </button>
      </div>

      {/* Bookmarklet tip */}
      <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-400 space-y-1">
        <p className="font-medium text-neutral-300">Tip: Save jobs from LinkedIn, XING, StepStone instantly</p>
        <p>Copy any job URL → click "Add job" → paste the URL. Then add the role details manually.</p>
      </div>

      {/* Status filters */}
      <div className="flex gap-2 flex-wrap">
        {([['', 'All'], ['new', 'New'], ['pursuing', 'Pursuing'], ['skipped', 'Skipped']] as const).map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v as typeof filter)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${filter === v ? 'bg-orange-700 border-orange-700 text-white' : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Job list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-neutral-500">
          <Briefcase size={32} className="mx-auto mb-3 opacity-30" />
          <p>{jobs.length === 0 ? 'No jobs added yet.' : 'No jobs match this filter.'}</p>
          {jobs.length === 0 && (
            <button onClick={() => setShowForm(true)} className="text-orange-400 text-sm mt-2 hover:underline">Add your first job</button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(job => (
            <div key={job.id} className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-700 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-medium text-sm text-white">{job.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[job.status]}`}>{job.status}</span>
                  </div>
                  <p className="text-xs text-neutral-400">{job.company}{job.location ? ` · ${job.location}` : ''}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{job.source} · {new Date(job.addedAt).toLocaleDateString()}</p>
                  {job.matchNotes && <p className="text-xs text-neutral-400 mt-2 italic">"{job.matchNotes}"</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {job.sourceUrl && (
                    <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-neutral-800 transition-colors">
                      <ExternalLink size={13} />
                    </a>
                  )}
                  <button onClick={() => remove(job.id)}
                    className="p-1.5 rounded-lg text-neutral-600 hover:text-red-400 hover:bg-neutral-800 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              {job.status !== 'skipped' && (
                <div className="flex gap-2 mt-3">
                  {job.status === 'new' && (
                    <>
                      <button onClick={() => updateStatus(job.id, 'pursuing')}
                        className="flex items-center gap-1 text-xs px-3 py-1 rounded-lg bg-blue-700 hover:bg-blue-600 text-white transition-colors">
                        <ChevronRight size={11} />Pursue
                      </button>
                      <button onClick={() => updateStatus(job.id, 'skipped')}
                        className="text-xs px-3 py-1 rounded-lg border border-neutral-700 text-neutral-400 hover:text-white transition-colors">
                        Skip
                      </button>
                    </>
                  )}
                  {job.status === 'pursuing' && (
                    <button onClick={() => updateStatus(job.id, 'skipped')}
                      className="text-xs px-3 py-1 rounded-lg border border-neutral-700 text-neutral-400 hover:text-white transition-colors">
                      Skip
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add job modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-neutral-800">
              <h2 className="font-semibold text-white">Add job</h2>
              <button onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <Field label="Job title *" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Head of Design" />
              <Field label="Company *" value={form.company} onChange={v => setForm(f => ({ ...f, company: v }))} placeholder="Acme GmbH" />
              <Field label="Location" value={form.location} onChange={v => setForm(f => ({ ...f, location: v }))} placeholder="Berlin, Germany (Remote)" />
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Source</label>
                <select value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-600">
                  {SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <Field label="Job URL" value={form.sourceUrl} onChange={v => setForm(f => ({ ...f, sourceUrl: v }))} placeholder="https://linkedin.com/jobs/..." />
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Job description (paste here)</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Paste the full job description…"
                  rows={5}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-orange-600 resize-none" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">Why this role? (your notes)</label>
                <textarea value={form.matchNotes} onChange={e => setForm(f => ({ ...f, matchNotes: e.target.value }))}
                  placeholder="Strong match on design systems, B2B SaaS experience…"
                  rows={2}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-orange-600 resize-none" />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={submit}
                  className="flex-1 py-2 rounded-lg bg-orange-700 hover:bg-orange-600 text-white text-sm font-medium transition-colors">
                  Save job
                </button>
                <button onClick={() => setShowForm(false)}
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

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-neutral-400">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-orange-600" />
    </div>
  )
}
