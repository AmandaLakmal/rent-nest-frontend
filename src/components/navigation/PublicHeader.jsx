import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Menu as MenuIcon } from 'lucide-react'
import { Link } from 'react-router'
import AppButton from '../ui/AppButton'
import Logo from '../ui/Logo'
import ThemeMenu from './ThemeMenu'

const links = [
  { to: '/#homes', label: 'Find a place' },
  { to: '/login', label: 'Log in' },
  { to: '/signup', label: 'Sign up' },
]

export default function PublicHeader() {
  return (
    <header data-tone="brand" className="bg-brand text-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" aria-label="RentNest home" className="flex min-h-11 items-center rounded-lg">
          <Logo />
        </Link>

        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            <AppButton variant="ghost" to={links[0].to}>{links[0].label}</AppButton>
            <AppButton variant="ghost" to={links[1].to}>{links[1].label}</AppButton>
            <AppButton variant="accent" to={links[2].to}>{links[2].label}</AppButton>
          </nav>
          <ThemeMenu />
          <div className="md:hidden">
            <Menu>
              <MenuButton aria-label="Open menu" className="grid size-11 place-items-center rounded-control transition hover:bg-white/10">
                <MenuIcon size={24} aria-hidden="true" />
              </MenuButton>
              <MenuItems
                transition
                anchor={{ to: 'bottom end', gap: 8, padding: 12 }}
                className="z-50 w-56 rounded-control border border-line bg-surface p-1.5 text-ink shadow-dialog transition duration-150 focus:outline-none data-closed:scale-95 data-closed:opacity-0"
              >
                {links.map((l) => (
                  <MenuItem key={l.to}>
                    <Link to={l.to} className="flex min-h-11 items-center rounded-lg px-3 font-medium data-focus:bg-soft">
                      {l.label}
                    </Link>
                  </MenuItem>
                ))}
              </MenuItems>
            </Menu>
          </div>
        </div>
      </div>
    </header>
  )
}
