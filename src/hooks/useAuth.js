import { use } from 'react'
import { AuthContext } from '../context/auth-context'

export const useAuth = () => use(AuthContext)
