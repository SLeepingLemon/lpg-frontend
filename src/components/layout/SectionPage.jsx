import ErrorState from '../common/ErrorState'
import Spinner from '../common/Spinner'
import NoDeviceCard from '../devices/NoDeviceCard'
import DeviceHeading from './DeviceHeading'
import { useCylinderData } from '../../hooks/useCylinderData'
import { useLiveDevice } from '../../hooks/useLiveDevice'
import { useNow } from '../../hooks/useNow'
import { getAuthErrorMessage } from '../../utils/authErrors'

export default function SectionPage({ title, children }) {
  const live = useLiveDevice()
  const { data, loading, refreshing, error, refresh } = useCylinderData()
  const now = useNow()
  const label = live.device?.name ?? live.device?.deviceId
  const noDevice = live.devices?.length === 0

  let content
  if (noDevice) content = <NoDeviceCard />
  else if (live.device && data) content = children(data, now)
  else if (live.loading || loading) content = <Spinner className="mx-auto size-8 text-slate-400" />
  else if (live.error ?? error) {
    content = (
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ErrorState title={`Couldn't load ${title.toLowerCase()}`} message={getAuthErrorMessage(live.error ?? error)} onRetry={refresh} retrying={refreshing} />
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DeviceHeading label={label} title={title} />
      {content}
    </main>
  )
}
