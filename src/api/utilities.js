import { apiDelete, apiPost } from './client'

export const previewShares = (values) => apiPost('/api/utility-bills/preview', values)
export const saveSharedBill = (values) => apiPost('/api/utility-bills', values)
export const removeSharedBill = (id) => apiDelete(`/api/utility-bills/${id}`)
