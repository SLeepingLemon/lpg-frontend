import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { watchMyDevices } from '../services/deviceService'
import { subscribeToConnection } from '../services/mqttService'
import { pickDevice } from '../utils/devices'
import { LiveDeviceContext } from './liveDeviceContextInstance'

export function LiveDeviceProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid
  const storageKey = `smartlpg.device.${uid}`
  const [devices, setDevices] = useState(null)
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(() => localStorage.getItem(storageKey))
  const [connection, setConnection] = useState(null)

  useEffect(() => {
    if (!uid) return undefined
    const unsubscribe = watchMyDevices(
      uid,
      (next) => {
        setDevices(next)
        setError(null)
      },
      setError,
    )
    return () => {
      unsubscribe()
      setDevices(null)
      setError(null)
    }
  }, [uid])

  const device = devices ? pickDevice(devices, selectedId) : null
  const deviceId = device?.deviceId

  useEffect(() => {
    if (!deviceId) return undefined
    const unsubscribe = subscribeToConnection(deviceId, setConnection)
    return () => {
      unsubscribe()
      setConnection(null)
    }
  }, [deviceId])

  const selectDevice = useCallback(
    (id) => {
      localStorage.setItem(storageKey, id)
      setSelectedId(id)
    },
    [storageKey],
  )

  const value = useMemo(
    () => ({ devices, device, selectDevice, connection, loading: devices === null && !error, error }),
    [devices, device, selectDevice, connection, error],
  )

  return <LiveDeviceContext.Provider value={value}>{children}</LiveDeviceContext.Provider>
}
