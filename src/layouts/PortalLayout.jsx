import { House, LogOut, Users } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import ThemeMenu from '../components/navigation/ThemeMenu'
import Logo from '../components/ui/Logo'
import { useAuth } from '../hooks/useAuth'
import { homePath, roleLabel } from '../utils/roles'

// Pages are added here as they are built.
const linksFor = (user) => [
  { to: homePath(user), label: 'Home', Icon: House, end: true },
  ...(user.role === 'COMPANY_ADMIN' ? [{ to: '/landlord/users', label: 'Users', Icon: Users }] : []),
]

export default function PortalLayout() {
  const { user, logout } = useAuth()
  const links = linksFor(user)
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <a href="#main" className="sr-only z-50 rounded-control bg-accent px-4 py-3 font-semibold text-on-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-3">
        Skip to content
      </a>

      <aside data-tone="brand" className="flex items-center justify-between gap-3 bg-brand px-4 py-3 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:flex-col lg:items-stretch lg:justify-start lg:py-6">
        <Link to={homePath(user)} aria-label="RentNest home" className="flex min-h-11 items-center rounded-lg px-1 lg:px-2.5">
          <Logo size={32} />
        </Link>
        <nav aria-label="Main" className="mt-5 hidden flex-col gap-1 lg:flex">
          {links.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="flex min-h-11 items-center gap-3 rounded-control px-3 transition hover:bg-white/10 aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-on-accent">
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 lg:mt-auto lg:flex-wrap lg:border-t lg:border-white/20 lg:pt-4">
          <div className="hidden w-full px-2.5 pb-2 lg:block">
            <p className="font-semibold break-words">{user.fullName}</p>
            <p className="text-sm text-on-brand-muted">{roleLabel(user.role)}, {user.companyName}</p>
          </div>
          <ThemeMenu />
          <button type="button" onClick={logout} className="flex min-h-11 items-center gap-2 rounded-control px-3 transition hover:bg-white/10">
            <LogOut size={20} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-7 pb-28 focus:outline-none sm:px-8 lg:pt-10 lg:pb-12">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>

      {links.length > 1 && (
        <nav aria-label="Main" data-tone="surface" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          {links.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm text-muted aria-[current=page]:font-semibold aria-[current=page]:text-primary">
              <Icon size={22} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}
