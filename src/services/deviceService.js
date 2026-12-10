import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../config/firebase'

const toIso = (timestamp) => timestamp?.toDate().toISOString()

function toDevice(deviceId, data) {
  const loadCell = data.latest?.sensors?.loadCell
  return {
    deviceId,
    name: data.name,
    capacityKg: data.capacityKg,
    tareWeightKg: data.tareWeightKg,
    lastSeenAt: toIso(data.lastSeenAt),
    latest: loadCell ? { grossWeightKg: loadCell.grossWeightKg, sentAt: toIso(data.latest.sentAt) } : null,
  }
}

export function watchDevice(deviceId, onChange, onError) {
  const fail = (error) => {
    console.warn('[Smart LPG] Live device error.', error)
    onError(error)
  }

  if (!db) {
    fail(Object.assign(new Error('Firestore is not configured.'), { code: 'device/demo' }))
    return () => {}
  }

  return onSnapshot(
    doc(db, 'devices', deviceId),
    (snapshot) => {
      if (snapshot.exists()) onChange(toDevice(snapshot.id, snapshot.data()))
      else fail(Object.assign(new Error(`devices/${deviceId} does not exist.`), { code: 'device/not-found' }))
    },
    fail,
  )
}
