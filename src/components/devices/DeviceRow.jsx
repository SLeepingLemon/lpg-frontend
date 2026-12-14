import { ChevronRight, Cpu, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/routes'
import { renameDevice } from '../../services/userService'
import { getAuthErrorMessage } from '../../utils/authErrors'
import Button from '../common/Button'

const NAME_MAX = 32

export default function DeviceRow({ device, onOpen }) {
  const label = device.name ?? device.deviceId
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  function startEditing() {
    setValue(device.name ?? '')
    setError(null)
    setEditing(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await renameDevice(device.deviceId, value.trim())
      setEditing(false)
    } catch (err) {
      setError(getAuthErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <li>
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Device name"
              placeholder="e.g. Kitchen cylinder"
              required
              maxLength={NAME_MAX}
              autoFocus
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="h-9 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm text-ink focus:border-brand-500 focus:outline-none"
            />
            <Button type="submit" size="sm" loading={saving} disabled={!value.trim()}>
              Save
            </Button>
            <Button variant="secondary" size="sm" disabled={saving} onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
          {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
        </form>
      </li>
    )
  }

  return (
    <li className="flex overflow-hidden rounded-xl border border-slate-200">
      <Link
        to={ROUTES.dashboard}
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 p-3 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <Cpu className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-medium text-ink ${device.name ? '' : 'font-mono'}`}>{label}</span>
          <span className="block text-xs text-slate-500">View readings</span>
        </span>
        <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={startEditing}
        aria-label={`Rename ${label}`}
        className="flex items-center border-l border-slate-200 px-4 text-slate-500 transition-colors hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"
      >
        <Pencil className="size-4" aria-hidden="true" />
      </button>
    </li>
  )
}
