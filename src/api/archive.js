import axiosInstance from './axiosInstance'

export const getArchivedEntities = (entityType, params = {}) =>
  axiosInstance.get('/archive/', { params: { entity_type: entityType, ...params } })

export const restoreArchivedEntity = (entityType, id) =>
  axiosInstance.post(`/archive/${id}/restore/`, null, { params: { entity_type: entityType } })

export const getArchiveSummary = (params = {}) => axiosInstance.get('/archive/summary/', { params })
