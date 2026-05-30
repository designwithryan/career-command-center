"use client"

import { useRouter, usePathname } from "next/navigation"
import { Badge } from "@/components/ui/badge"

const ROUNDS = [
  { value: "recruiter", label: "Recruiter" },
  { value: "hm", label: "HM / Portfolio" },
  { value: "team", label: "Team / Peer" },
  { value: "executive", label: "Executive" },
]

const CATEGORIES = [
  { value: "leadership", label: "Leadership" },
  { value: "design-systems", label: "Design Systems" },
  { value: "team-building", label: "Team Building" },
  { value: "ai", label: "AI" },
  { value: "product", label: "Product" },
  { value: "intro", label: "Intro" },
  { value: "general", label: "General" },
]

const COMPANIES = [
  { value: "anaconda", label: "Anaconda" },
  { value: "digitas", label: "Digitas" },
  { value: "general", label: "General" },
]

export function PrepFilters({ active }: { active: { round?: string; category?: string; company?: string } }) {
  const router = useRouter()
  const pathname = usePathname()

  function toggle(key: string, value: string) {
    const params = new URLSearchParams()
    if (active.round && key !== "round") params.set("round", active.round)
    if (active.category && key !== "category") params.set("category", active.category)
    if (active.company && key !== "company") params.set("company", active.company)

    // Toggle: if already active, remove it
    const current = active[key as keyof typeof active]
    if (current !== value) params.set(key, value)

    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="space-y-3">
      <FilterRow label="Round" items={ROUNDS} activeValue={active.round} onToggle={(v) => toggle("round", v)} />
      <FilterRow label="Category" items={CATEGORIES} activeValue={active.category} onToggle={(v) => toggle("category", v)} />
      <FilterRow label="Company" items={COMPANIES} activeValue={active.company} onToggle={(v) => toggle("company", v)} />
    </div>
  )
}

function FilterRow({
  label,
  items,
  activeValue,
  onToggle,
}: {
  label: string
  items: { value: string; label: string }[]
  activeValue?: string
  onToggle: (v: string) => void
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-xs text-neutral-500 shrink-0 w-16">{label}</span>
      <div className="flex gap-1.5">
        {items.map((item) => (
          <button key={item.value} onClick={() => onToggle(item.value)}>
            <Badge
              variant={activeValue === item.value ? "default" : "outline"}
              className={`text-xs cursor-pointer whitespace-nowrap transition-colors ${
                activeValue === item.value
                  ? "bg-green-700 text-white border-green-700 hover:bg-green-600"
                  : "border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white"
              }`}
            >
              {item.label}
            </Badge>
          </button>
        ))}
      </div>
    </div>
  )
}
