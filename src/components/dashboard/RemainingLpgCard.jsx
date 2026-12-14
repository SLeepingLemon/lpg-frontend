import { Gauge } from 'lucide-react'
import { CRITICAL_LPG_G, CYLINDER_CAPACITY_G, LOW_LPG_G } from '../../config/constants'
import { formatGrams, formatPercent } from '../../utils/formatters'
import Card from '../common/Card'
import StatusBadge from '../common/StatusBadge'
import { CYLINDER_STATUS_META } from '../common/statusConfig'

const barPosition = (grams) => `${(grams / CYLINDER_CAPACITY_G) * 100}%`

export default function RemainingLpgCard({ percent, lpgG, capacityG, status, className = '' }) {
  const meta = CYLINDER_STATUS_META[status]
  const width = Number.isFinite(percent) ? percent : 0

  return (
    <Card title="Remaining Gas" icon={Gauge} action={<StatusBadge status={status} />} className={className}>
      <p className="text-6xl font-bold tracking-tight text-ink tabular-nums">{formatGrams(lpgG)}</p>
      <p className="mt-2 text-lg text-slate-600">
        <span className="font-semibold text-ink tabular-nums">{formatPercent(percent)}</span> of {formatGrams(capacityG)}
      </p>

      <div className="mt-6">
        <div
          role="progressbar"
          aria-label="Remaining gas"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(width)}
          aria-valuetext={`${formatPercent(percent)} remaining, ${formatGrams(lpgG)}`}
          className="relative h-4 overflow-hidden rounded-full bg-slate-100"
        >
          <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${meta?.bar ?? 'bg-slate-400'}`} style={{ width: `${width}%` }} />
          {[CRITICAL_LPG_G, LOW_LPG_G].map((grams) => (
            <span key={grams} aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-white" style={{ left: barPosition(grams) }} />
          ))}
        </div>
        <div className="relative mt-2 h-4 text-xs text-slate-500" aria-hidden="true">
          <span className="absolute" style={{ left: barPosition(CRITICAL_LPG_G) }}>
            Critical {CRITICAL_LPG_G} g · Low {LOW_LPG_G} g
          </span>
          <span className="absolute right-0">Full</span>
        </div>
      </div>
    </Card>
  )
}
