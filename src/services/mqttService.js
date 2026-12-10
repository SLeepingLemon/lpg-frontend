import mqtt from 'mqtt'

export function parseConnection(text) {
  try {
    const { connection } = JSON.parse(text)
    return connection === 'online' || connection === 'offline' ? connection : null
  } catch {
    return null
  }
}

export function subscribeToConnection(deviceId, onChange) {
  const url = import.meta.env.VITE_MQTT_URL
  if (!url) return () => {}

  const client = mqtt.connect(url, {
    username: import.meta.env.VITE_MQTT_USERNAME || undefined,
    password: import.meta.env.VITE_MQTT_PASSWORD || undefined,
    clientId: `lpg-web-${Math.random().toString(16).slice(2, 10)}`,
    reconnectPeriod: 5000,
    connectTimeout: 10_000,
  })

  client.on('connect', () => client.subscribe(`smartlpg/v1/devices/${deviceId}/connection`, { qos: 1 }))
  client.on('message', (_topic, payload) => {
    const status = parseConnection(payload.toString())
    if (status) onChange(status)
  })
  // An 'error' event with no listener throws.
  client.on('error', (error) => console.warn('[mqtt]', error.message))

  return () => client.end(true)
}
