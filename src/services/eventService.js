import { collection, getDocs, limit, onSnapshot, orderBy, query, startAfter } from 'firebase/firestore'
import { BELL_EVENTS_LIMIT, HISTORY_PAGE_SIZE } from '../config/constants'
import { db } from '../config/firebase'
import { toIso } from './deviceService'

const demoError = () => Object.assign(new Error('Firestore is not configured.'), { code: 'device/demo' })

const newestFirst = (deviceId) => [collection(db, 'devices', deviceId, 'events'), orderBy('occurredAt', 'desc')]

function toEvent(doc) {
  const { type, occurredAt } = doc.data()
  return { id: doc.id, type, occurredAt: toIso(occurredAt) }
}

export function watchLatestEvents(deviceId, onChange, onError) {
  if (!db) {
    onError(demoError())
    return () => {}
  }

  return onSnapshot(
    query(...newestFirst(deviceId), limit(BELL_EVENTS_LIMIT)),
    (snapshot) => onChange(snapshot.docs.map(toEvent)),
    onError,
  )
}

export async function getEventsPage(deviceId, after) {
  if (!db) throw demoError()

  const snapshot = await getDocs(query(...newestFirst(deviceId), ...(after ? [startAfter(after)] : []), limit(HISTORY_PAGE_SIZE)))
  return {
    events: snapshot.docs.map(toEvent),
    cursor: snapshot.docs.at(-1) ?? after,
    hasMore: snapshot.docs.length === HISTORY_PAGE_SIZE,
  }
}
