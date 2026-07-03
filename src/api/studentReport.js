import axiosInstance from './axiosInstance'

export const getStudentReport = (id, yearId) =>
  axiosInstance
    .get(`/students/${id}/report/`, { params: yearId ? { year: yearId } : {} })
    .then(r => r.data)
