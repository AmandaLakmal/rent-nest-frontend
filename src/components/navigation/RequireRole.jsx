import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import { homePath } from '../../utils/roles'
import ErrorState from '../feedback/ErrorState'

/** For convenience only. The backend checks every permission itself. */
export default function RequireRole({ roles }) {
  const { status, user, reload } = useAuth()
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
  return <Outlet />
}
