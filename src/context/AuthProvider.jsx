import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMe, logout as logoutRequest } from '../api/auth'
import { SESSION_ENDED } from '../api/client'
import { companyInAddress, mainUrl } from '../utils/address'
import { AuthContext } from './auth-context'

/** status: 'loading', 'ready' or 'error' (the backend could not be reached). */
export default function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null })

  const load = useCallback(
    () =>
      getMe()
        .then((user) => setState({ status: 'ready', user }))
        .catch((error) => {
          // Logged in, but this address belongs to another company. The main site opens the right one.
          if (error.status === 403 && companyInAddress()) window.location.replace(mainUrl('/login'))
          else setState({ status: error.status === 401 ? 'ready' : 'error', user: null })
        }),
    [],
  )

  useEffect(() => {
    load()
    const ended = () => setState({ status: 'ready', user: null })
    window.addEventListener(SESSION_ENDED, ended)
    return () => window.removeEventListener(SESSION_ENDED, ended)
  }, [load])

  const setUser = useCallback((user) => setState({ status: 'ready', user }), [])
  const logout = useCallback(async () => {
    await logoutRequest()
    setUser(null)
  }, [setUser])

  const value = useMemo(() => ({ ...state, setUser, logout, reload: load }), [state, setUser, logout, load])
  return <AuthContext value={value}>{children}</AuthContext>
}
