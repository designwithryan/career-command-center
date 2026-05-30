import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrainCircuit, CheckCircle, ChevronRight, Clock } from 'lucide-react'
import { getPracticedQuestionIds, getRecentRecordingCount } from '../lib/storage'
import allQuestions from '../data/questions.json'
import type { Question } from '../types'

const ROUNDS = [{ v: '', l: 'All' }, { v: 'recruiter', l: 'Recruiter' }, { v: 'hm', l: 'HM' }, { v: 'team', l: 'Team' }, { v: 'executive', l: 'Executive' }]
const CATS = [{ v: '', l: 'All' }, { v: 'leadership', l: 'Leadership' }, { v: 'design-systems', l: 'Design Systems' }, { v: 'team-building', l: 'Team Building' }, { v: 'ai', l: 'AI' }, { v: 'intro', l: 'Intro' }, { v: 'general', l: 'General' }]
const COS = [{ v: '', l: 'All' }, { v: 'anaconda', l: 'Anaconda' }, { v: 'digitas', l: 'Digitas' }, { v: 'general', l: 'General' }]

const catColor: Record<string, string> = {
  leadership: 'border-purple-700 text-purple-400',
  'design-systems': 'border-blue-700 text-blue-400',
  'team-building': 'border-cyan-700 text-cyan-400',
  ai: 'border-pink-700 text-pink-400',
  intro: 'border-green-700 text-green-400',
  general: 'border-neutral-600 text-neutral-400',
}

export function Prep() {
  const [round, setRound] = useState('')
  const [cat, setCat] = useState('')
  const [company, setCompany] = useState('')
  const practiced = getPracticedQuestionIds()
  const weekCount = getRecentRecordingCount(7)

  const filtered = (allQuestions as Question[]).filter(q => {
    if (round && q.round !== round) return false
    if (cat && q.category !== cat) return false
    if (company === 'general' && q.company !== null) return false
    if (company && company !== 'general' && q.company !== company) return false
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BrainCircuit size={22} className="text-green-400" />Interview Prep
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            {filtered.length} questions · {practiced.size} practiced · {weekCount} sessions this week
          </p>
        </div>
        <span className="text-xs px-2 py-1 rounded-full border border-green-700 text-green-400">{weekCount} this week</span>
      </div>

      <div className="space-y-2">
        <FilterRow label="Round" items={ROUNDS} value={round} onChange={setRound} />
        <FilterRow label="Category" items={CATS} value={cat} onChange={setCat} />
        <FilterRow label="Company" items={COS} value={company} onChange={setCompany} />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-neutral-500">
          <BrainCircuit size={32} className="mx-auto mb-3 opacity-30" />
          <p>No questions match this filter.</p>
          <button onClick={() => { setRound(''); setCat(''); setCompany('') }} className="text-green-400 text-sm mt-2 hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(q => {
            const isPracticed = practiced.has(q.id)
            return (
              <Link key={q.id} to={`/prep/${q.id}`}
                className={`flex items-start justify-between p-4 rounded-xl border transition-colors group ${isPracticed ? 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-600' : 'bg-neutral-900 border-neutral-800 hover:border-green-700/50'}`}>
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {isPracticed
                    ? <CheckCircle size={15} className="text-green-500 shrink-0 mt-0.5" />
                    : <div className="w-4 h-4 rounded-full border-2 border-neutral-600 shrink-0 mt-0.5" />}
                  <div className="min-w-0">
                    <p className="text-sm text-neutral-200 leading-snug line-clamp-2">{q.text.split('\n')[0]}</p>
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${catColor[q.category] ?? 'border-neutral-600 text-neutral-400'}`}>{q.category.replace('-', ' ')}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full border border-neutral-700 text-neutral-500">{q.round === 'hm' ? 'HM' : q.round}</span>
                      {q.company && <span className="text-xs px-2 py-0.5 rounded-full border border-neutral-700 text-neutral-500 capitalize">{q.company}</span>}
                      {isPracticed && <span className="flex items-center gap-1 text-xs text-neutral-500"><Clock size={10} />done</span>}
                    </div>
                  </div>
                </div>
                <ChevronRight size={15} className="text-neutral-600 group-hover:text-neutral-400 shrink-0 mt-0.5 ml-2 transition-colors" />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FilterRow({ label, items, value, onChange }: { label: string; items: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-xs text-neutral-500 shrink-0 w-16">{label}</span>
      <div className="flex gap-1.5">
        {items.map(item => (
          <button key={item.v} onClick={() => onChange(item.v)}
            className={`text-xs px-3 py-1 rounded-full border whitespace-nowrap transition-colors ${value === item.v ? 'bg-green-700 border-green-700 text-white' : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white'}`}>
            {item.l}
          </button>
        ))}
      </div>
    </div>
  )
}
