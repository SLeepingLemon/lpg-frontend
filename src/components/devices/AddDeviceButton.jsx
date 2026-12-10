import { Plus } from 'lucide-react'
import { useCallback, useId, useRef, useState } from 'react'
import { MAX_DEVICES } from '../../config/constants'
import { useDismiss } from '../../hooks/useDismiss'
import { useLiveDevice } from '../../hooks/useLiveDevice'
import { claimDevice } from '../../services/userService'
import { getAuthErrorMessage } from '../../utils/authErrors'
import { normalizeDeviceId } from '../../utils/devices'
import FormField from '../auth/FormField'
import Button from '../common/Button'

const CLAIM_ERRORS = {
  400: 'Use only letters, numbers, - and _.',
  403: "Your account isn't set up yet. Sign out, sign in again, then retry.",
  404: 'No device with that ID has sent data yet. Check the ID and that the device is on.',
}

export default function AddDeviceButton({ variant = 'primary' }) {
  const { devices, selectDevice } = useLiveDevice()
  const full = devices?.length >= MAX_DEVICES
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const panelRef = useRef(null)
  const buttonRef = useRef(null)
  const titleId = useId()

  const close = useCallback(() => {
    setOpen(false)
    setValue('')
    setError('')
  }, [])
  useDismiss(panelRef, open, close, buttonRef)

  async function handleSubmit(event) {
    event.preventDefault()
    const deviceId = normalizeDeviceId(value)
    setSaving(true)
    setError('')
    try {
      await claimDevice(deviceId)
      selectDevice(deviceId)
      close()
    } catch (err) {
      setError(CLAIM_ERRORS[err.status] ?? getAuthErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Button ref={buttonRef} variant={variant} disabled={full} onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden="true" />
        Add a device
      </Button>
      {full && <p className="mt-2 text-xs text-slate-500">One device per account for now.</p>}

      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 id={titleId} className="text-lg font-semibold text-ink">
              Add a device
            </h2>
            <form noValidate onSubmit={handleSubmit} className="mt-4 grid gap-4">
              <FormField
                id="deviceId"
                label="Device ID"
                placeholder="lpg-a1b2c3d4e5f6"
                helper="lpg- followed by the device's MAC address, no colons."
                autoComplete="off"
                autoFocus
                value={value}
                onChange={(event) => setValue(event.target.value)}
                error={error}
              />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={close}>
                  Cancel
                </Button>
                <Button type="submit" loading={saving} disabled={!value.trim()}>
                  Add device
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
