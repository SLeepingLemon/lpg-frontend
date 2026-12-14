import AlarmHistoryCard from '../components/dashboard/AlarmHistory'
import SectionPage from '../components/layout/SectionPage'
import { useEventHistory } from '../hooks/useEventHistory'
import { useLiveDevice } from '../hooks/useLiveDevice'

export default function AlarmHistory() {
  const { device } = useLiveDevice()
  const history = useEventHistory(device?.deviceId)

  return (
    <SectionPage title="History">
      {(_, now) => (
        <AlarmHistoryCard
          events={history.events}
          now={now}
          error={history.error}
          hasMore={history.hasMore}
          loadingMore={history.loadingMore}
          onLoadMore={history.loadMore}
        />
      )}
    </SectionPage>
  )
}
