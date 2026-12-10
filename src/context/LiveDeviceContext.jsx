import { useEffect, useMemo, useState } from 'react'
import { DEVICE_ID } from '../config/constants'
import { watchDevice } from '../services/deviceService'
import { subscribeToConnection } from '../services/mqttService'
import { LiveDeviceContext } from './liveDeviceContextInstance'

export function LiveDeviceProvider({ deviceId = DEVICE_ID, children }) {
  const [device, setDevice] = useState(null)
  const [error, setError] = useState(null)
  const [connection, setConnection] = useState(null)

  useEffect(
    () =>
      watchDevice(
        deviceId,
        (next) => {
          setDevice(next)
          setError(null)
        },
        setError,
      ),
    [deviceId],
  )

  useEffect(() => {
    const unsubscribe = subscribeToConnection(deviceId, setConnection)
    return () => {
      unsubscribe()
      setConnection(null)
    }
  }, [deviceId])

  const value = useMemo(() => ({ device, connection, loading: !device && !error, error }), [device, connection, error])

  return <LiveDeviceContext.Provider value={value}>{children}</LiveDeviceContext.Provider>
}
