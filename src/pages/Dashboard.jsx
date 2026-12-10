import { CloudOff, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import AlarmHistory from '../components/dashboard/AlarmHistory'
import CylinderDetailsCard from '../components/dashboard/CylinderDetailsCard'
import CylinderStatusCard from '../components/dashboard/CylinderStatusCard'
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton'
import EstimatedDaysCard from '../components/dashboard/EstimatedDaysCard'
import LastReadingCard from '../components/dashboard/LastReadingCard'
import LowLpgBanner from '../components/dashboard/LowLpgBanner'
import RemainingLpgCard from '../components/dashboard/RemainingLpgCard'
import UsageChart from '../components/dashboard/UsageChart'
import WeightBreakdownCard from '../components/dashboard/WeightBreakdownCard'
import AddDeviceButton from '../components/devices/AddDeviceButton'
import { useAuth } from '../hooks/useAuth'
import { useCylinderData } from '../hooks/useCylinderData'
import { useLiveDevice } from '../hooks/useLiveDevice'
import { useNow } from '../hooks/useNow'
import { getAuthErrorMessage } from '../utils/authErrors'
import { formatTimeAgo } from '../utils/formatters'
import { CYLINDER_STATUS, toCylinderView } from '../utils/lpgCalculations'

function RefreshIndicator({ lastUpdated, refreshing, onRefresh, now }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500">
      <span aria-live="polite">
        {refreshing ? 'Updating…' : lastUpdated ? `Updated ${formatTimeAgo(lastUpdated, now)}` : ''}
      </span>
      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        aria-label="Refresh data"
        className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-white hover:text-ink disabled:opacity-60"
      >
        <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
      </button>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const live = useLiveDevice()
  const { data, loading: dataLoading, refreshing, error: dataError, lastUpdated, refresh } = useCylinderData()
  const now = useNow()
  // Dismissal is per severity level, so escalating from Low → Critical shows the banner again.
  const [dismissedLevel, setDismissedLevel] = useState(null)

  const loading = live.loading || dataLoading
  const error = live.error ?? dataError
  const label = live.device?.name ?? live.device?.deviceId
  const noDevice = live.devices?.length === 0
  const view = live.device && data ? toCylinderView(live.device, data.usage, now) : null
  const bannerLevel = [CYLINDER_STATUS.LOW, CYLINDER_STATUS.CRITICAL].includes(view?.status) ? view.status : null

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Cylinder overview</h1>
            <p className="mt-1 text-sm text-slate-600">
              {label ?? (loading ? 'Loading cylinder…' : '')}
              {user?.isMock && <span className="ml-2 rounded bg-slate-200/70 px-1.5 py-0.5 text-xs font-medium text-slate-600">Demo data</span>}
            </p>
          </div>
          {live.device && data && <RefreshIndicator lastUpdated={lastUpdated} refreshing={refreshing} onRefresh={refresh} now={now} />}
        </div>

        {noDevice && (
          <Card className="flex flex-col items-center">
            <EmptyState title="No device yet" message="Add your Smart LPG device to see its readings." />
            <AddDeviceButton />
          </Card>
        )}

        {loading && !view && !noDevice && <DashboardSkeleton />}

        {!view && !loading && error && (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <ErrorState title="Couldn't load cylinder data" message={getAuthErrorMessage(error)} onRetry={refresh} retrying={refreshing} />
          </div>
        )}

        {view && (
          <div className="grid gap-5">
            {error && (
              <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                <CloudOff className="size-4 text-slate-500" aria-hidden="true" />
                <span className="flex-1">Couldn&apos;t refresh. Showing the last data received.</span>
                <button type="button" onClick={refresh} className="rounded font-semibold text-brand-500 hover:text-brand-700">
                  Retry
                </button>
              </div>
            )}

            {bannerLevel && dismissedLevel !== bannerLevel && (
              <LowLpgBanner
                critical={bannerLevel === CYLINDER_STATUS.CRITICAL}
                percent={view.percent}
                lpgG={view.lpgG}
                daysRemaining={view.daysRemaining}
                onDismiss={() => setDismissedLevel(bannerLevel)}
              />
            )}

            <div className="grid gap-5 lg:grid-cols-3">
              <RemainingLpgCard
                className="lg:col-span-2"
                percent={view.percent}
                lpgG={view.lpgG}
                capacityG={view.capacityG}
                status={view.status}
              />
              <CylinderStatusCard status={view.status} lpgG={view.lpgG} gas={view.gas} tilt={view.tilt} />

              <EstimatedDaysCard
                daysRemaining={view.daysRemaining}
                dailyUsageG={view.dailyUsageG}
                periodDays={data.usage?.periodDays}
                now={now}
              />
              <WeightBreakdownCard grossG={view.grossG} tareG={view.tareG} lpgG={view.lpgG} />
              <LastReadingCard grossG={view.grossG} timestamp={view.lastReadingAt} isStale={view.isStale} now={now} />

              <CylinderDetailsCard label={label} percent={view.percent} status={view.status} capacityG={view.capacityG} tareG={view.tareG} />
              <UsageChart className="lg:col-span-2" history={data.usageHistory} />
            </div>

            <AlarmHistory alarms={data.alarms} now={now} />
          </div>
        )}
    </main>
  )
}
