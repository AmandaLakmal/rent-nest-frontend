import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Building2, ChartColumn, Ellipsis, FileText, House, LogOut, MessageSquareText, ScrollText, Users, Wallet, Wrench, Zap } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import ThemeMenu from '../components/navigation/ThemeMenu'
import Logo from '../components/ui/Logo'
import { useAuth } from '../hooks/useAuth'
import { STAFF, homePath, roleLabel } from '../utils/roles'

// Pages are added here as they are built.
const linksFor = (user) => [
  user.role === 'SYSTEM_OWNER' ? { to: '/owner', label: 'Companies', Icon: Building2, end: true } : { to: homePath(user), label: 'Home', Icon: House, end: true },
  ...[
    { to: '/landlord/payments', label: 'Payments', Icon: Wallet, roles: STAFF },
    { to: '/landlord/repairs', label: 'Repairs', Icon: Wrench, roles: STAFF },
    { to: '/landlord/leases', label: 'Leases', Icon: FileText, roles: STAFF },
    { to: '/landlord/properties', label: 'Properties', Icon: Building2, roles: STAFF },
    { to: '/landlord/utilities', label: 'Shared bills', Icon: Zap, roles: STAFF },
    { to: '/landlord/reports', label: 'Reports', Icon: ChartColumn, roles: STAFF },
    { to: '/landlord/enquiries', label: 'Enquiries', Icon: MessageSquareText, roles: STAFF },
    { to: '/landlord/users', label: 'Users', Icon: Users, roles: ['COMPANY_ADMIN'] },
    { to: '/landlord/audit', label: 'Audit log', Icon: ScrollText, roles: ['COMPANY_ADMIN', 'LANDLORD'] },
  ].filter((link) => link.roles.includes(user.role)),
]

const tab = 'flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm text-muted aria-[current=page]:font-semibold aria-[current=page]:text-primary'

export default function PortalLayout() {
  const { user, logout } = useAuth()
  const links = linksFor(user)
  // A phone has room for four tabs. The rest go under More.
  const tabs = links.length > 4 ? links.slice(0, 3) : links
  const more = links.slice(tabs.length)
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <a href="#main" className="sr-only z-50 rounded-control bg-accent px-4 py-3 font-semibold text-on-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-3">
        Skip to content
      </a>

      <aside data-tone="brand" className="flex items-center justify-between gap-3 bg-brand px-4 py-3 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:flex-col lg:items-stretch lg:justify-start lg:py-6">
        <Link to={homePath(user)} aria-label="RentNest home" className="flex min-h-11 items-center rounded-lg px-1 lg:px-2.5">
          <Logo size={32} />
        </Link>
        <nav aria-label="Main" data-tour="menu" className="mt-5 hidden flex-col gap-1 lg:flex">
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
        <nav aria-label="Main" data-tour="menu" data-tone="surface" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          {tabs.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={tab}>
              <Icon size={22} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
          {more.length > 0 && (
            <Menu>
              <MenuButton className={tab}>
                <Ellipsis size={22} aria-hidden="true" />
                More
              </MenuButton>
              <MenuItems anchor={{ to: 'top end', gap: 8, padding: 12 }} className="z-50 w-56 rounded-control border border-line bg-surface p-1.5 text-ink shadow-dialog focus:outline-none">
                {more.map(({ to, label, Icon }) => (
                  <MenuItem key={to}>
                    <Link to={to} className="flex min-h-12 items-center gap-3 rounded-lg px-3 font-medium data-focus:bg-soft">
                      <Icon size={20} aria-hidden="true" />
                      {label}
                    </Link>
                  </MenuItem>
                ))}
              </MenuItems>
            </Menu>
          )}
        </nav>
      )}
      <ScrollRestoration />
    </div>
  )
}
