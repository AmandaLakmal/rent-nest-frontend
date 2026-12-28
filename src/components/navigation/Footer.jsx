import { Link } from 'react-router'
import Logo from '../ui/Logo'

const groups = [
  {
    title: 'Find a place',
    links: [
      ['Houses', '/?type=HOUSE#homes'],
      ['Annexes', '/?type=ANNEXE#homes'],
      ['Apartments', '/?type=APARTMENT#homes'],
      ['Boarding rooms', '/?type=ROOM#homes'],
      ['Shops', '/?type=SHOP#homes'],
    ],
  },
  {
    title: 'For landlords',
    links: [
      ['Create an account', '/signup'],
      ['Log in', '/login'],
    ],
  },
  {
    title: 'For tenants',
    links: [
      ['Pay rent', '/login'],
      ['Report a problem', '/login'],
      ['My lease', '/login'],
    ],
  },
]

const linkClass = 'inline-flex min-h-11 items-center hover:underline'

export default function Footer() {
  return (
    <footer data-tone="brand" className="bg-brand text-white">
      <div className="mx-auto grid max-w-[1200px] gap-x-10 gap-y-9 px-4 pt-14 pb-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr_1.3fr]">
        <div>
          <Logo size={36} />
          <p className="mt-3.5 max-w-72 text-on-brand-muted">
            Rental property management for landlords and tenants in Sri Lanka.
          </p>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="mb-2 text-lg text-accent">{g.title}</h2>
            <ul>
              {g.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className={linkClass}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="mb-2 text-lg text-accent">Contact</h2>
          <address className="not-italic">
            <p className="py-2.5">Udawatta Software</p>
            <p><a href="tel:+94740862346" className={linkClass}>+94 74 086 2346</a></p>
            <p><a href="mailto:lakmalamanda@gmail.com" className={`${linkClass} break-all`}>lakmalamanda@gmail.com</a></p>
          </address>
        </div>
      </div>
      <div className="bg-brand-deep">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-7 px-4 py-3 text-[15px] sm:px-6">
          <span className="py-2">© 2026 Udawatta Software. All rights reserved.</span>
          <span className="flex flex-wrap gap-x-6">
            <Link to="/privacy" className={linkClass}>Privacy policy</Link>
            <Link to="/terms" className={linkClass}>Terms of use</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
