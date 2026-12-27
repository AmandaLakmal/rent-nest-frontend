import { use } from 'react'
import { ToastContext } from '../context/toast-context'

/** const toast = useToast(); toast('Invite sent') */
export const useToast = () => use(ToastContext)
