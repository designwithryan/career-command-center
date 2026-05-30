import { Kanban } from "lucide-react"

export default function Tracker() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Kanban size={22} className="text-purple-400" />
          Pipeline Tracker
        </h1>
        <p className="text-neutral-400 text-sm mt-1">Application Kanban — coming in Phase 3</p>
      </div>
      <div className="p-8 bg-neutral-900 border border-neutral-800 rounded-xl text-center text-neutral-500">
        <Kanban size={32} className="mx-auto mb-3 opacity-30" />
        <p>The 7-column Kanban pipeline will be built in Phase 3.</p>
      </div>
    </div>
  )
}
