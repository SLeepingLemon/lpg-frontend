import { apiClient } from './apiClient'

const ALREADY_EXISTS = 409

export function ensureAccount() {
  return apiClient.post('/users').catch((err) => {
    if (err.status !== ALREADY_EXISTS) throw err
  })
}
