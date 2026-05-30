import { Briefcase } from "lucide-react"

export default function JobFeed() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Briefcase size={22} className="text-orange-400" />
          Job Board
        </h1>
        <p className="text-neutral-400 text-sm mt-1">Daily job discovery — coming in Phase 2</p>
      </div>
      <div className="p-8 bg-neutral-900 border border-neutral-800 rounded-xl text-center text-neutral-500">
        <Briefcase size={32} className="mx-auto mb-3 opacity-30" />
        <p>Job scraping and discovery will be built in Phase 2.</p>
        <p className="text-sm mt-1">For now, focus on interview prep — it&apos;s ready to use.</p>
      </div>
    </div>
  )
}
