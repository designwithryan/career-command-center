import { Settings } from "lucide-react"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings size={22} className="text-neutral-400" />
          Settings
        </h1>
        <p className="text-neutral-400 text-sm mt-1">CV, job preferences, Gmail — coming in Phase 4</p>
      </div>
      <div className="p-8 bg-neutral-900 border border-neutral-800 rounded-xl text-center text-neutral-500">
        <Settings size={32} className="mx-auto mb-3 opacity-30" />
        <p>Settings including CV upload, Gmail connection and API keys will be added in Phase 4.</p>
      </div>
    </div>
  )
}
