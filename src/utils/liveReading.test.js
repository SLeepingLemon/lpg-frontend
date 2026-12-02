import { describe, expect, it } from 'vitest'
import {
  READING_SOURCE,
  parseTelemetryReading,
  pickLatestReading,
  toCylinderSnapshot,
  toDeviceStatus,
} from './liveReading'

const RECEIVED_AT = '2026-12-02T10:00:05.000Z'

const telemetry = (overrides = {}) =>
  JSON.stringify({
    schemaVersion: 1,
    bootId: 'boot-1',
    sequence: 1,
    sentAt: '2026-12-02T10:00:00Z',
    power: { motherBatteryPercent: 90, childBatteryPercent: 80 },
    sensors: { loadCell: { grossWeightKg: 20.2, rawCounts: 1, stable: true }, mq6: { rawAdc: 1200, status: 'normal' } },
    ...overrides,
  })

const device = {
  deviceId: 'device-001',
  name: 'Kitchen LPG Monitor',
  capacityKg: 11,
  tareWeightKg: 14,
  lastSeenAt: '2026-12-02T09:55:00.000Z',
  latest: { grossWeightKg: 20.5, sentAt: '2026-12-02T09:55:00.000Z' },
}

describe('parseTelemetryReading', () => {
  it('extracts gross weight and normalises sentAt', () => {
    expect(parseTelemetryReading(telemetry(), RECEIVED_AT)).toEqual({
      grossWeightKg: 20.2,
      sentAt: '2026-12-02T10:00:00.000Z',
      receivedAt: RECEIVED_AT,
    })
  })
  it('rejects malformed JSON', () => {
    expect(parseTelemetryReading('{not json', RECEIVED_AT)).toBeNull()
  })
  it('rejects another schema version', () => {
    expect(parseTelemetryReading(telemetry({ schemaVersion: 2 }), RECEIVED_AT)).toBeNull()
  })
  it('rejects a missing weight or an invalid sentAt', () => {
    expect(parseTelemetryReading(telemetry({ sensors: {} }), RECEIVED_AT)).toBeNull()
    expect(parseTelemetryReading(telemetry({ sentAt: 'yesterday' }), RECEIVED_AT)).toBeNull()
  })
})

describe('pickLatestReading', () => {
  const newer = { grossWeightKg: 20.2, sentAt: '2026-12-02T10:00:00.000Z', receivedAt: RECEIVED_AT }
  const older = { grossWeightKg: 21, sentAt: '2026-12-02T09:00:00.000Z', receivedAt: RECEIVED_AT }

  it('uses MQTT when its reading is newer than Firestore', () => {
    expect(pickLatestReading(device.latest, newer)).toEqual({
      grossWeightKg: 20.2,
      sentAt: newer.sentAt,
      source: READING_SOURCE.MQTT,
    })
  })
  it('keeps MQTT when the worker writes the same reading to Firestore', () => {
    const sameReading = { grossWeightKg: newer.grossWeightKg, sentAt: newer.sentAt }
    expect(pickLatestReading(sameReading, newer).source).toBe(READING_SOURCE.MQTT)
  })
  it('keeps Firestore when MQTT is older or absent', () => {
    expect(pickLatestReading(device.latest, older).source).toBe(READING_SOURCE.FIRESTORE)
    expect(pickLatestReading(device.latest, null)).toEqual({ ...device.latest, source: READING_SOURCE.FIRESTORE })
  })
  it('uses MQTT when Firestore has no reading yet', () => {
    expect(pickLatestReading(null, older).source).toBe(READING_SOURCE.MQTT)
  })
  it('returns null when neither has a reading', () => {
    expect(pickLatestReading(null, null)).toBeNull()
  })
})

describe('toCylinderSnapshot', () => {
  it('combines Firestore config with the chosen reading', () => {
    expect(toCylinderSnapshot(device, { grossWeightKg: 20.2, sentAt: RECEIVED_AT })).toMatchObject({
      deviceId: 'device-001',
      label: 'Kitchen LPG Monitor',
      capacityKg: 11,
      tareWeightKg: 14,
      grossWeightKg: 20.2,
      lastReadingAt: RECEIVED_AT,
    })
  })
  it('leaves weight and time undefined before the first reading', () => {
    const snapshot = toCylinderSnapshot(device, null)
    expect(snapshot.grossWeightKg).toBeUndefined()
    expect(snapshot.lastReadingAt).toBeUndefined()
  })
})

describe('toDeviceStatus', () => {
  it('uses the later of Firestore lastSeenAt and MQTT arrival', () => {
    expect(toDeviceStatus(device, { receivedAt: RECEIVED_AT }).lastSeenAt).toBe(RECEIVED_AT)
    expect(toDeviceStatus(device, { receivedAt: '2026-12-02T09:00:00.000Z' }).lastSeenAt).toBe(device.lastSeenAt)
    expect(toDeviceStatus(device, null).lastSeenAt).toBe(device.lastSeenAt)
  })
})
