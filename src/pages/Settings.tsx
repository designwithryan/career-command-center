import { useState } from 'react'
import { Settings as SettingsIcon, Key, Target, CheckCircle, AlertCircle } from 'lucide-react'
import { getGeminiKey, setGeminiKey, getTargetRole, setTargetRole } from '../lib/storage'

const ROLES = ['Director of Design', 'Head of Design System', 'CDO / VP Design']

export function Settings() {
  const [apiKey, setApiKey] = useState(getGeminiKey)
  const [role, setRole] = useState(getTargetRole)
  const [keySaved, setKeySaved] = useState(false)
  const [roleSaved, setRoleSaved] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'ok' | 'fail' | null>(null)

  const saveKey = () => {
    setGeminiKey(apiKey.trim())
    setKeySaved(true)
    setTestResult(null)
    setTimeout(() => setKeySaved(false), 2000)
  }

  const saveRole = (r: string) => {
    setRole(r)
    setTargetRole(r)
    setRoleSaved(true)
    setTimeout(() => setRoleSaved(false), 2000)
  }

  const testKey = async () => {
    if (!apiKey.trim()) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with just: ok' }] }] }),
        }
      )
      setTestResult(res.ok ? 'ok' : 'fail')
    } catch {
      setTestResult('fail')
    }
    setTesting(false)
  }

  return (
    <div className="max-w-lg space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <SettingsIcon size={22} className="text-neutral-400" />Settings
        </h1>
        <p className="text-neutral-400 text-sm mt-1">Configure AI feedback and your target role</p>
      </div>

      {/* Gemini API Key */}
      <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-xl space-y-4">
        <div className="flex items-center gap-2">
          <Key size={16} className="text-neutral-400" />
          <h2 className="font-medium text-white text-sm">Gemini API Key</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/60 text-green-400 border border-green-800 ml-auto">Free tier</span>
        </div>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Get a free key from <strong className="text-neutral-300">Google AI Studio</strong>: visit{' '}
          <code className="bg-neutral-800 px-1 rounded text-xs">aistudio.google.com</code> → Get API key → Create API key.
          No credit card required. 1,500 free requests per day.
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={e => { setApiKey(e.target.value); setTestResult(null) }}
            placeholder="AIzaSy…"
            className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-green-600 font-mono" />
          <button onClick={testKey} disabled={!apiKey.trim() || testing}
            className="px-3 py-2 rounded-lg border border-neutral-700 text-xs text-neutral-400 hover:text-white hover:border-neutral-500 transition-colors disabled:opacity-40">
            {testing ? 'Testing…' : 'Test'}
          </button>
          <button onClick={saveKey} disabled={!apiKey.trim()}
            className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-600 text-white text-sm font-medium transition-colors disabled:opacity-40">
            {keySaved ? '✓ Saved' : 'Save'}
          </button>
        </div>
        {testResult === 'ok' && (
          <div className="flex items-center gap-2 text-xs text-green-400">
            <CheckCircle size={12} />API key is working correctly
          </div>
        )}
        {testResult === 'fail' && (
          <div className="flex items-center gap-2 text-xs text-red-400">
            <AlertCircle size={12} />Invalid key or API unreachable — double-check and retry
          </div>
        )}
        {!getGeminiKey() && (
          <div className="p-3 bg-yellow-950/40 border border-yellow-800/50 rounded-lg text-xs text-yellow-300">
            No API key set. AI feedback is disabled until you add a key above.
          </div>
        )}
      </div>

      {/* Target role */}
      <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-xl space-y-4">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-neutral-400" />
          <h2 className="font-medium text-white text-sm">Target role</h2>
          {roleSaved && <span className="text-xs text-green-400 ml-auto">✓ Saved</span>}
        </div>
        <p className="text-xs text-neutral-400">AI feedback is tailored to this seniority level.</p>
        <div className="flex flex-col gap-2">
          {ROLES.map(r => (
            <button key={r} onClick={() => saveRole(r)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-left transition-colors ${role === r ? 'bg-green-900/40 border-green-700 text-white' : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white'}`}>
              {role === r && <CheckCircle size={14} className="text-green-400 shrink-0" />}
              {role !== r && <div className="w-3.5 h-3.5 rounded-full border-2 border-neutral-600 shrink-0" />}
              <span className="text-sm">{r}</span>
            </button>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-500 space-y-1">
        <p className="font-medium text-neutral-400">Career Command Center</p>
        <p>All data is stored locally in your browser (localStorage). Nothing is sent to any server except Gemini API calls for AI feedback.</p>
        <p className="pt-1">Built with Vite + React + Tailwind. Hosted on GitHub Pages.</p>
      </div>
    </div>
  )
}
