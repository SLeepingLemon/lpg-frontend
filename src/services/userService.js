import { apiClient } from './apiClient'

const ALREADY_EXISTS = 409

export function ensureAccount() {
  return apiClient.post('/users').catch((err) => {
    if (err.status !== ALREADY_EXISTS) throw err
  })
}

export function claimDevice(deviceId) {
  return apiClient.post(`/devices/${encodeURIComponent(deviceId)}/claim`)
}

export function renameDevice(deviceId, name) {
  return apiClient.patch(`/devices/${encodeURIComponent(deviceId)}`, { name })
}
