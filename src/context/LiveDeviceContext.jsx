import { useEffect, useMemo, useState } from 'react'
import { DEVICE_ID } from '../config/constants'
import { watchDevice } from '../services/deviceService'
import { LiveDeviceContext } from './liveDeviceContextInstance'

export function LiveDeviceProvider({ deviceId = DEVICE_ID, children }) {
  const [device, setDevice] = useState(null)
  const [error, setError] = useState(null)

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

  const value = useMemo(() => ({ device, loading: !device && !error, error }), [device, error])

  return <LiveDeviceContext.Provider value={value}>{children}</LiveDeviceContext.Provider>
}
