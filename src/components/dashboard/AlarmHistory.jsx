import { BellRing, CircleCheck } from 'lucide-react'
import { getAuthErrorMessage } from '../../utils/authErrors'
import { formatDateTime, formatTimeAgo } from '../../utils/formatters'
import Button from '../common/Button'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import ErrorState from '../common/ErrorState'
import { eventMeta } from '../common/eventMeta'
import Spinner from '../common/Spinner'
import StatusBadge from '../common/StatusBadge'

function AlarmType({ type }) {
  const meta = eventMeta(type)
  const Icon = meta.icon
  return (
    <span className="inline-flex items-center gap-2 font-medium text-ink">
      <Icon className="size-4 text-slate-500" aria-hidden="true" />
      {meta.label}
    </span>
  )
}

function EventList({ events, now }) {
  return (
    <>
      {/* Desktop / tablet: table */}
      <div className="-mx-5 hidden overflow-x-auto sm:-mx-6 md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-y border-slate-100 bg-slate-50/70 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3">Time</th>
              <th scope="col" className="px-3 py-3">Type</th>
              <th scope="col" className="px-3 py-3">Details</th>
              <th scope="col" className="px-6 py-3">Severity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {events.map((event) => {
              const meta = eventMeta(event.type)
              return (
                <tr key={event.id}>
                  <td className="px-6 py-3.5 align-top whitespace-nowrap">
                    <time dateTime={event.occurredAt} className="block font-medium text-ink">
                      {formatTimeAgo(event.occurredAt, now)}
                    </time>
                    <span className="text-xs text-slate-500">{formatDateTime(event.occurredAt)}</span>
                  </td>
                  <td className="px-3 py-3.5 align-top whitespace-nowrap">
                    <AlarmType type={event.type} />
                  </td>
                  <td className="px-3 py-3.5 align-top text-slate-600">{meta.details}</td>
                  <td className="px-6 py-3.5 align-top">
                    <StatusBadge severity={meta.severity} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked list */}
      <ul className="-mx-5 divide-y divide-slate-100 border-t border-slate-100 md:hidden">
        {events.map((event) => {
          const meta = eventMeta(event.type)
          return (
            <li key={event.id} className="px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <AlarmType type={event.type} />
                <StatusBadge severity={meta.severity} />
              </div>
              <p className="mt-1.5 text-sm text-slate-600">{meta.details}</p>
              <time dateTime={event.occurredAt} className="mt-2 block text-xs text-slate-500">
                {formatDateTime(event.occurredAt)}
              </time>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function AlarmHistory({ events, now, error, hasMore, loadingMore, onLoadMore }) {
  let content
  if (events === null && error) {
    content = <ErrorState title="Couldn't load history" message={getAuthErrorMessage(error)} onRetry={onLoadMore} retrying={loadingMore} />
  } else if (events === null) {
    content = (
      <div className="flex justify-center py-10">
        <Spinner className="size-8 text-slate-400" label="Loading history" />
      </div>
    )
  } else if (events.length === 0) {
    content = <EmptyState icon={CircleCheck} title="No alarms recorded" message="Low LPG, device and cylinder events will appear here." />
  } else {
    content = (
      <>
        <EventList events={events} now={now} />
        {hasMore && (
          <div className="mt-4 flex flex-col items-center gap-2">
            {error && (
              <p role="alert" className="text-sm text-red-700">
                Couldn&apos;t load more. Try again.
              </p>
            )}
            <Button variant="secondary" size="sm" loading={loadingMore} onClick={onLoadMore}>
              Load more
            </Button>
          </div>
        )}
      </>
    )
  }

  return (
    <Card title="Alarms & detection history" icon={BellRing}>
      {content}
    </Card>
  )
}
