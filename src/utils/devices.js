export const normalizeDeviceId = (input) => input.trim().toLowerCase()

export const pickDevice = (devices, selectedId) =>
  devices.find((device) => device.deviceId === selectedId) ?? devices[0] ?? null

export const sortDevices = (devices) =>
  [...devices].sort((a, b) => (a.name ?? a.deviceId).localeCompare(b.name ?? b.deviceId))
