import axiosInstance from './axiosInstance'

export const listBackups = () => axiosInstance.get('/backup/')

export const createBackup = () => axiosInstance.post('/backup/')

export const restoreBackup = (filename) => axiosInstance.post('/backup/restore/', { filename })
