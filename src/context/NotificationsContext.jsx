import { useCallback, useEffect, useMemo, useState } from 'react'
import { bellEvents, isNewer } from '../components/common/eventMeta'
import { useAuth } from '../hooks/useAuth'
import { useLiveDevice } from '../hooks/useLiveDevice'
import { watchLatestEvents } from '../services/eventService'
import { NotificationsContext } from './notificationsContextInstance'

const seenKey = (uid) => `smartlpg.bellSeenAt.${uid}`

function readSeenAt(uid) {
  try {
    return localStorage.getItem(seenKey(uid))
  } catch {
    return null
  }
}

function saveSeenAt(uid, seenAt) {
  try {
    localStorage.setItem(seenKey(uid), seenAt)
  } catch (error) {
    console.warn('[Smart LPG] Could not save the bell seen time.', error)
  }
}

export function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid
  const { device, devices, error: deviceError } = useLiveDevice()
  const deviceId = device?.deviceId
  const [events, setEvents] = useState(null)
  const [error, setError] = useState(null)
  const [seenAt, setSeenAt] = useState(() => readSeenAt(uid))
  const [dotSince, setDotSince] = useState(seenAt)

  useEffect(() => {
    if (!deviceId) return
    return watchLatestEvents(
      deviceId,
      (list) => {
        setEvents(list)
        setError(null)
        if (list.length && readSeenAt(uid) === null) {
          saveSeenAt(uid, list[0].occurredAt)
          setSeenAt(list[0].occurredAt)
          setDotSince(list[0].occurredAt)
        }
      },
      setError,
    )
  }, [deviceId, uid])

  const newest = events?.[0]?.occurredAt
  const markSeen = useCallback(() => {
    setDotSince(seenAt)
    if (!newest) return
    setSeenAt(newest)
    saveSeenAt(uid, newest)
  }, [seenAt, newest, uid])

  const value = useMemo(() => {
    const notifications = bellEvents(events ?? [])
    return {
      notifications,
      newCount: notifications.filter((event) => isNewer(event, seenAt)).length,
      isNew: (event) => isNewer(event, dotSince),
      loaded: events !== null || devices?.length === 0,
      error: error ?? deviceError,
      markSeen,
    }
  }, [events, seenAt, dotSince, devices, error, deviceError, markSeen])

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}
