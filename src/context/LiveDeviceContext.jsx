import { useEffect, useMemo, useState } from 'react'
import { DEVICE_ID } from '../config/constants'
import { watchDevice } from '../services/deviceService'
import { MQTT_CONNECTION, subscribeToTelemetry } from '../services/mqttService'
import { pickLatestReading, toCylinderSnapshot, toDeviceStatus } from '../utils/liveReading'
import { LiveDeviceContext } from './liveDeviceContextInstance'

export function LiveDeviceProvider({ deviceId = DEVICE_ID, children }) {
  const [device, setDevice] = useState(null)
  const [error, setError] = useState(null)
  const [mqttReading, setMqttReading] = useState(null)
  const [mqttConnection, setMqttConnection] = useState(MQTT_CONNECTION.CONNECTING)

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

  useEffect(
    () => subscribeToTelemetry(deviceId, { onReading: setMqttReading, onConnectionChange: setMqttConnection }),
    [deviceId],
  )

  const value = useMemo(() => {
    const reading = device ? pickLatestReading(device.latest, mqttReading) : null
    return {
      snapshot: device ? toCylinderSnapshot(device, reading) : null,
      device: device ? toDeviceStatus(device, mqttReading) : null,
      loading: !device && !error,
      error,
      source: reading?.source ?? null,
      mqttConnection,
    }
  }, [device, error, mqttReading, mqttConnection])

  return <LiveDeviceContext.Provider value={value}>{children}</LiveDeviceContext.Provider>
}
