import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../config/firebase'
import { sortDevices } from '../utils/devices'

export const toIso = (timestamp) => timestamp?.toDate().toISOString()

function toDevice(deviceId, { name, latest }) {
  return {
    deviceId,
    name,
    latest: latest ? { sentAt: toIso(latest.sentAt), weight: latest.weight, gas: latest.gas, tilt: latest.tilt } : null,
  }
}

export function watchMyDevices(uid, onChange, onError) {
  const fail = (error) => {
    console.warn('[Smart LPG] Live device error.', error)
    onError(error)
  }

  if (!db) {
    fail(Object.assign(new Error('Firestore is not configured.'), { code: 'device/demo' }))
    return () => {}
  }

  return onSnapshot(
    query(collection(db, 'devices'), where('ownerUids', 'array-contains', uid)),
    (snapshot) => onChange(sortDevices(snapshot.docs.map((doc) => toDevice(doc.id, doc.data())))),
    fail,
  )
}
