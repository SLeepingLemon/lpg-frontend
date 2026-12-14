import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../config/routes'

const SECTIONS = [
  { to: ROUTES.dashboard, label: 'Dashboard' },
  { to: ROUTES.alarmHistory, label: 'Alarm history' },
  { to: ROUTES.usage, label: 'Usage' },
]

export default function SectionNav() {
  return (
    <nav aria-label="Sections" className="sticky top-16 z-10 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl px-4 sm:gap-6 sm:px-6 lg:px-8">
        {SECTIONS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex-1 border-b-2 py-3 text-center text-sm font-semibold whitespace-nowrap transition-colors sm:flex-none ${
                isActive ? 'border-brand-500 text-brand-500' : 'border-transparent text-slate-500 hover:text-ink'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
