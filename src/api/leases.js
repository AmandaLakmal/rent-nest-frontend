import { apiDelete, apiPost, apiPut, apiUpload } from './client'

export const createLease = (values) => apiPost('/api/leases', values)
export const updateLease = (id, values) => apiPut(`/api/leases/${id}`, values)
export const deleteLease = (id) => apiDelete(`/api/leases/${id}`)
export const activateLease = (id) => apiPost(`/api/leases/${id}/activate`)
export const endLease = (id, values) => apiPost(`/api/leases/${id}/terminate`, values)
export const renewLease = (id) => apiPost(`/api/leases/${id}/renew`)

export const createRecord = (leaseId, type, items) => apiPost(`/api/leases/${leaseId}/inspections`, { type, items })
export const updateRecord = (id, items) => apiPut(`/api/inspections/${id}`, { items })
export const addRoomPhoto = (id, itemId, file) => apiUpload(`/api/inspections/${id}/photos`, file, { itemId })
export const deleteRoomPhoto = (id, photoId) => apiDelete(`/api/inspections/${id}/photos/${photoId}`)
export const acknowledgeRecord = (id, values) => apiPost(`/api/inspections/${id}/acknowledge`, values)

export const addDeduction = (leaseId, { file, ...values }) => apiUpload(`/api/leases/${leaseId}/deductions`, file, values)
export const removeDeduction = (id) => apiDelete(`/api/deductions/${id}`)
export const planRelist = (id, relist) => apiPut(`/api/leases/${id}/relist`, { relist })
