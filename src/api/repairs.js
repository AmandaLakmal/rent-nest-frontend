import { apiPost, apiPut, apiUpload } from './client'

export const reportRepair = (values) => apiPost('/api/maintenance', values)
export const assignWorker = (id, workerId) => apiPost(`/api/maintenance/${id}/assign`, { workerId })
export const moveRepair = (id, values) => apiPost(`/api/maintenance/${id}/status`, values)
export const updateRepair = (id, values) => apiPut(`/api/maintenance/${id}`, values)
export const answerQuestion = (id, answer) => apiPost(`/api/maintenance/${id}/answer`, { answer })
export const addRepairPhoto = (id, file) => apiUpload(`/api/maintenance/${id}/photos`, file)
