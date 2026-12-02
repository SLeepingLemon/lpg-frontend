import { EXPECTED_PUBLISH_INTERVAL_MINUTES } from '../config/constants'

export const READING_SOURCE = {
  MQTT: 'mqtt',
  FIRESTORE: 'firestore',
}

const timeOf = (iso) => (iso ? Date.parse(iso) : Number.NEGATIVE_INFINITY)
const laterOf = (a, b) => (timeOf(b) > timeOf(a) ? b : a)

/** Telemetry message text (contract v1) → `{ grossWeightKg, sentAt, receivedAt }`, or null when unusable. */
export function parseTelemetryReading(text, receivedAt) {
  let message
  try {
    message = JSON.parse(text)
  } catch {
    return null
  }

  const grossWeightKg = message?.sensors?.loadCell?.grossWeightKg
  const sentAtMs = Date.parse(message?.sentAt)
  if (message?.schemaVersion !== 1 || !Number.isFinite(grossWeightKg) || Number.isNaN(sentAtMs)) return null

  return { grossWeightKg, sentAt: new Date(sentAtMs).toISOString(), receivedAt }
}

export function pickLatestReading(firestoreLatest, mqttReading) {
  if (mqttReading && timeOf(mqttReading.sentAt) >= timeOf(firestoreLatest?.sentAt)) {
    return { grossWeightKg: mqttReading.grossWeightKg, sentAt: mqttReading.sentAt, source: READING_SOURCE.MQTT }
  }
  if (firestoreLatest) return { ...firestoreLatest, source: READING_SOURCE.FIRESTORE }
  return null
}

export function toCylinderSnapshot(device, reading) {
  return {
    cylinderId: device.deviceId,
    label: device.name,
    deviceId: device.deviceId,
    capacityKg: device.capacityKg,
    tareWeightKg: device.tareWeightKg,
    grossWeightKg: reading?.grossWeightKg,
    lastReadingAt: reading?.sentAt,
    installedAt: undefined,
  }
}

export function toDeviceStatus(device, mqttReading) {
  return {
    deviceId: device.deviceId,
    name: device.name,
    lastSeenAt: laterOf(device.lastSeenAt, mqttReading?.receivedAt),
    publishIntervalSeconds: EXPECTED_PUBLISH_INTERVAL_MINUTES * 60,
  }
}
