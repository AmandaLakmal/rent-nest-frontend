import { createBrowserRouter } from 'react-router'
import RequireRole from './components/navigation/RequireRole'
import PortalLayout from './layouts/PortalLayout'
import PublicLayout from './layouts/PublicLayout'
import { STAFF } from './utils/roles'

// Each page is loaded only when it is opened.
const page = (load) => async () => ({ Component: (await load()).default })
const home = page(() => import('./pages/portal/HomePage'))

const portal = (roles, children) => ({
  element: <RequireRole roles={roles} />,
  children: [{ element: <PortalLayout />, children }],
})

export const router = createBrowserRouter([
  {
    HydrateFallback: () => null,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/', lazy: page(() => import('./pages/public/ListingsPage')) },
          { path: '/login', lazy: page(() => import('./pages/account/LoginPage')) },
          { path: '/signup', lazy: page(() => import('./pages/account/SignUpPage')) },
          { path: '/accept-invite', lazy: page(() => import('./pages/account/AcceptInvitePage')) },
          { path: '/forgot-password', lazy: page(() => import('./pages/account/ForgotPasswordPage')) },
          { path: '/reset-password', lazy: page(() => import('./pages/account/ResetPasswordPage')) },
          { path: '*', lazy: page(() => import('./pages/public/NotFoundPage')) },
        ],
      },
      portal(STAFF, [{ path: '/landlord', lazy: home }]),
      portal(['COMPANY_ADMIN'], [{ path: '/landlord/users', lazy: page(() => import('./pages/landlord/UsersPage')) }]),
      portal(['TENANT'], [{ path: '/tenant', lazy: home }]),
      portal(['WORKER'], [{ path: '/worker', lazy: home }]),
    ],
  },
])
