import { NavLink } from 'react-router-dom'
import { BarChart3, BrainCircuit, Briefcase, Kanban, Settings } from 'lucide-react'

const links = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/prep', label: 'Prep', icon: BrainCircuit },
  { to: '/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/tracker', label: 'Pipeline', icon: Kanban },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Nav() {
  return (
    <header className="border-b border-neutral-800 bg-neutral-900/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 flex items-center justify-between h-14">
        <span className="font-semibold text-sm text-white tracking-tight">Career Command Center</span>
        <nav className="flex items-center gap-0.5">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  isActive ? 'bg-neutral-700 text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`
              }
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
