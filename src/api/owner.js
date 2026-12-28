import { apiPut } from './client'

export const companiesPath = (page) => `/api/owner/companies?page=${page}`
export const changeCompanyAccess = (id, on) => apiPut(`/api/owner/companies/${id}/access`, { on })
