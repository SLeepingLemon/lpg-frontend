import { BellRing, ChartColumn, LayoutDashboard } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/routes'
import { useLiveDevice } from '../../hooks/useLiveDevice'

const SECTIONS = [
  { to: ROUTES.dashboard, label: 'Dashboard', icon: LayoutDashboard },
  { to: ROUTES.history, label: 'History', icon: BellRing },
  { to: ROUTES.usage, label: 'Usage', icon: ChartColumn },
]

export default function SectionNav() {
  const { pathname } = useLocation()
  const { devices } = useLiveDevice()
  if (devices?.length === 0 || !SECTIONS.some(({ to }) => to === pathname)) return null

  return (
    <nav aria-label="Sections" className="bg-canvas/95 pt-4 pb-1 backdrop-blur-sm sm:sticky sm:top-16 sm:z-10 sm:pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-2 border-b border-slate-200 sm:gap-8">
          {SECTIONS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex flex-1 items-center justify-center gap-2 pt-2 pb-3.5 text-sm font-semibold tracking-wide whitespace-nowrap uppercase transition-colors focus-visible:outline-2 focus-visible:outline-brand-500 sm:flex-none sm:justify-start ${
                  isActive
                    ? 'text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-t-[3px] after:bg-brand-500'
                    : 'text-slate-500 hover:text-ink'
                }`
              }
            >
              <Icon className="size-5 text-brand-500 max-sm:hidden" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
