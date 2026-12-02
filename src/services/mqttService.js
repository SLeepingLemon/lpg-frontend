import mqtt from 'mqtt'
import { parseTelemetryReading } from '../utils/liveReading'

// Browsers can't open raw TCP, so the broker must offer MQTT over WebSocket:
// ws://127.0.0.1:9001 locally, wss://<cluster>.s1.eu.hivemq.cloud:8884/mqtt on HiveMQ.
const config = {
  url: import.meta.env.VITE_MQTT_URL,
  username: import.meta.env.VITE_MQTT_USERNAME || undefined,
  password: import.meta.env.VITE_MQTT_PASSWORD || undefined,
}

export const MQTT_CONNECTION = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting',
  OFFLINE: 'offline',
  DISABLED: 'disabled',
}

export const telemetryTopic = (deviceId) => `smartlpg/v1/devices/${deviceId}/telemetry`

/** Streams parsed telemetry readings for one device. Returns the unsubscribe function. */
export function subscribeToTelemetry(deviceId, { onReading, onConnectionChange }) {
  if (!config.url) {
    console.warn('[mqtt] VITE_MQTT_URL is not set: live MQTT is off, showing Firestore only.')
    onConnectionChange(MQTT_CONNECTION.DISABLED)
    return () => {}
  }

  let client
  try {
    client = mqtt.connect(config.url, {
      username: config.username,
      password: config.password,
      clientId: `lpg-web-${Math.random().toString(16).slice(2, 10)}`,
      clean: true,
      protocolVersion: 4,
      reconnectPeriod: 5000,
      connectTimeout: 10_000,
    })
  } catch (error) {
    console.warn('[mqtt] invalid VITE_MQTT_URL:', error.message)
    onConnectionChange(MQTT_CONNECTION.DISABLED)
    return () => {}
  }

  const topic = telemetryTopic(deviceId)
  onConnectionChange(MQTT_CONNECTION.CONNECTING)

  client.on('connect', () => {
    onConnectionChange(MQTT_CONNECTION.CONNECTED)
    client.subscribe(topic, { qos: 0 }, (error) => {
      if (error) console.warn(`[mqtt] subscribe to ${topic} failed:`, error.message)
    })
  })
  client.on('reconnect', () => onConnectionChange(MQTT_CONNECTION.RECONNECTING))
  client.on('offline', () => onConnectionChange(MQTT_CONNECTION.OFFLINE))
  client.on('error', (error) => console.warn('[mqtt]', error.message))
  client.on('message', (_topic, payload) => {
    const reading = parseTelemetryReading(payload.toString(), new Date().toISOString())
    if (reading) onReading(reading)
  })

  return () => client.end(true)
}
