import { NavLink, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/review', label: 'Review' },
]

export function Nav() {
  const { pathname } = useLocation()
  const hidden = pathname === '/' || pathname === '/login' || pathname === '/verify'
  if (hidden) return null

  return (
    <header className="sticky top-0 z-10 bg-canvas border-b border-line">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <span className="font-mono text-sm font-medium tracking-widest text-accent">
          COACH
        </span>

        <nav className="flex items-center gap-1">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded text-sm transition-colors ${
                  isActive
                    ? 'bg-accent-bg text-accent font-medium'
                    : 'text-ink-muted hover:text-ink hover:bg-line'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <button className="text-sm text-ink-muted hover:text-ink transition-colors">
          Sign out
        </button>
      </div>
    </header>
  )
}
