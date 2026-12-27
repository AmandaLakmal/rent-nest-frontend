import { apiGet, apiPost } from './client'

export const getMe = () => apiGet('/api/auth/me')
export const login = (values) => apiPost('/api/auth/login', values)
export const logout = () => apiPost('/api/auth/logout')
export const signUp = (values) => apiPost('/api/public/companies', values)
export const acceptInvite = (values) => apiPost('/api/auth/accept-invite', values)
export const forgotPassword = (values) => apiPost('/api/auth/forgot-password', values)
export const resetPassword = (values) => apiPost('/api/auth/reset-password', values)
