import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../config/firebase'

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

const notSeeded = (deviceId) =>
  new Error(`devices/${deviceId} doesn't exist. Run "bun run seed <your-uid>" in lpg-worker.`)

const accessDenied = (deviceId) =>
  new Error(
    `Firestore denied access to devices/${deviceId}. Check that lpg-worker/firestore.rules is deployed ` +
      `and that the device's ownerUid is your UID (${auth?.currentUser?.uid ?? 'not signed in'}).`,
  )

export function watchDevice(deviceId, onChange, onError) {
  if (!db) {
    onError(new Error('Live data needs Firebase sign-in. Set the VITE_FIREBASE_* values and VITE_USE_MOCK_AUTH=false.'))
    return () => {}
  }

  return onSnapshot(
    doc(db, 'devices', deviceId),
    (snapshot) => {
      if (snapshot.exists()) onChange(toDevice(snapshot.id, snapshot.data()))
      else onError(notSeeded(deviceId))
    },
    (error) => onError(error.code === 'permission-denied' ? accessDenied(deviceId) : error),
  )
}
