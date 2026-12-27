import { apiPost, apiPut } from './client'

export const usersPath = (page) => `/api/users?page=${page}`
export const createUser = (values) => apiPost('/api/users', values)
export const updateUser = (id, values) => apiPut(`/api/users/${id}`, values)
export const resendInvite = (id) => apiPost(`/api/users/${id}/invite`)
