import { useCallback, useEffect, useRef, useState } from 'react'
import { getEventsPage } from '../services/eventService'

export function useEventHistory(deviceId) {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const cursor = useRef(null)
  const shownDevice = useRef(null)

  const show = useCallback((forDevice, page, append) => {
    if (shownDevice.current !== forDevice) return
    cursor.current = page.cursor
    setEvents((list) => (append ? [...list, ...page.events] : page.events))
    setHasMore(page.hasMore)
  }, [])

  useEffect(() => {
    shownDevice.current = deviceId
    if (!deviceId) return
    getEventsPage(deviceId, null).then(
      (page) => show(deviceId, page, false),
      (err) => {
        if (shownDevice.current === deviceId) setError(err)
      },
    )
  }, [deviceId, show])

  const loadMore = useCallback(async () => {
    const append = events !== null
    setLoadingMore(true)
    setError(null)
    try {
      show(deviceId, await getEventsPage(deviceId, append ? cursor.current : null), append)
    } catch (err) {
      if (shownDevice.current === deviceId) setError(err)
    } finally {
      setLoadingMore(false)
    }
  }, [deviceId, events, show])

  return { events, error, hasMore, loadingMore, loadMore }
}
