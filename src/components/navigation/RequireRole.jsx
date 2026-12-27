import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import { otherAddress } from '../../utils/address'
import { homePath } from '../../utils/roles'
import ErrorState from '../feedback/ErrorState'
import LeaveTo from './LeaveTo'

/** For convenience only. The backend checks every permission itself. */
export default function RequireRole({ roles }) {
  const { status, user, reload } = useAuth()
  const { pathname, search } = useLocation()
  if (status === 'loading') return null
  if (status === 'error') {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <ErrorState message="RentNest cannot be reached right now." onRetry={reload} />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={homePath(user)} replace />
  const url = otherAddress(user, pathname + search)
  return url ? <LeaveTo url={url} /> : <Outlet />
}
