import { apiPost, apiPut } from './client'

export const sendEnquiry = (listingId, values) => apiPost(`/api/public/listings/${listingId}/enquiries`, values)
export const setEnquiryStatus = (id, status) => apiPut(`/api/enquiries/${id}`, { status })
