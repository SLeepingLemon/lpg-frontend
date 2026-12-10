import { describe, expect, it, vi } from 'vitest'
import { apiClient } from './apiClient'
import { ensureAccount } from './userService'

vi.mock('./apiClient', () => ({ apiClient: { post: vi.fn() } }))

describe('ensureAccount', () => {
  it('treats 409 (already exists) as success', async () => {
    apiClient.post.mockRejectedValue({ status: 409 })
    await expect(ensureAccount()).resolves.toBeUndefined()
  })

  it('rethrows other failures', async () => {
    apiClient.post.mockRejectedValue({ status: 500 })
    await expect(ensureAccount()).rejects.toMatchObject({ status: 500 })
  })
})
