"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BrainCircuit, Briefcase, Kanban, Settings, BarChart3 } from "lucide-react"

const links = [
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/prep", label: "Prep", icon: BrainCircuit },
  { href: "/jobs/feed", label: "Jobs", icon: Briefcase },
  { href: "/tracker", label: "Pipeline", icon: Kanban },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <header className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="font-semibold text-sm text-white tracking-tight">
          Career Command Center
        </Link>
        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-neutral-700 text-white"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-800"
                }`}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
