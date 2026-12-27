import { apiDelete, apiPost, apiPut, apiUpload } from './client'

export const createProperty = (values) => apiPost('/api/properties', values)
export const updateProperty = (id, values) => apiPut(`/api/properties/${id}`, values)
export const archiveProperty = (id) => apiDelete(`/api/properties/${id}`)
export const setManagers = (id, userIds) => apiPut(`/api/properties/${id}/managers`, { userIds })
export const createUnit = (propertyId, values) => apiPost(`/api/properties/${propertyId}/units`, values)
export const updateUnit = (id, values) => apiPut(`/api/units/${id}`, values)
export const archiveUnit = (id) => apiDelete(`/api/units/${id}`)
export const addPhoto = (unitId, file) => apiUpload(`/api/units/${unitId}/photos`, file)
export const deletePhoto = (unitId, photoId) => apiDelete(`/api/units/${unitId}/photos/${photoId}`)
