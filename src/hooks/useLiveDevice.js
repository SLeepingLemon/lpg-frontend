import { useContext } from 'react'
import { LiveDeviceContext } from '../context/liveDeviceContextInstance'

export function useLiveDevice() {
  const context = useContext(LiveDeviceContext)
  if (!context) throw new Error('useLiveDevice must be used inside <LiveDeviceProvider>.')
  return context
}
