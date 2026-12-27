import { apiPost } from './client'

export const suggestRepair = (id) => apiPost(`/api/ai/maintenance/${id}/suggestion`)
export const askAboutLease = (leaseId, question) => apiPost('/api/ai/lease-question', { leaseId, question })
