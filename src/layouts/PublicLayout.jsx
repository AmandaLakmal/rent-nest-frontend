import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import Footer from '../components/navigation/Footer'
import LeaveTo from '../components/navigation/LeaveTo'
import PublicHeader from '../components/navigation/PublicHeader'
import { companyInAddress, mainUrl } from '../utils/address'

const isMainSite = (path) => ['/', '/signup', '/privacy', '/terms'].includes(path) || path.startsWith('/listings/')

export default function PublicLayout() {
  const { pathname, search, hash } = useLocation()
  // A company address has the login page and the portal. Listings, sign-up and the policies are on the main site.
  if (companyInAddress() && isMainSite(pathname)) {
    return pathname === '/' && !search && !hash ? <Navigate to="/login" replace /> : <LeaveTo url={mainUrl(pathname + search + hash)} />
  }
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-50 rounded-control bg-accent px-4 py-3 font-semibold text-on-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-3">
        Skip to content
      </a>
      <PublicHeader />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
