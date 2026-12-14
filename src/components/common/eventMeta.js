import { Bell, CircleCheck, Flame, OctagonAlert, RefreshCw, TrendingDown, TriangleAlert, Wifi, WifiOff } from 'lucide-react'

const RED = 'bg-red-50 text-red-700'
const AMBER = 'bg-amber-50 text-amber-700'
const SLATE = 'bg-slate-100 text-slate-600'
const SKY = 'bg-sky-50 text-sky-700'
const EMERALD = 'bg-emerald-50 text-emerald-700'

export const EVENT_META = {
  gas_leak: {
    label: 'Gas leak',
    details: 'Gas detected near the cylinder. Turn off the valve and open the windows.',
    severity: 'critical',
    icon: Flame,
    tint: RED,
    bell: true,
  },
  lpg_critical: {
    label: 'Critical LPG',
    details: 'Gas is almost empty. Replace the cylinder now.',
    severity: 'critical',
    icon: OctagonAlert,
    tint: RED,
    bell: true,
  },
  lpg_low: {
    label: 'Low LPG',
    details: 'Gas is running low. Plan a refill soon.',
    severity: 'warning',
    icon: TrendingDown,
    tint: AMBER,
    bell: true,
  },
  scale_tilted: {
    label: 'Cylinder tilted',
    details: 'The cylinder is tilted. Stand it upright.',
    severity: 'warning',
    icon: TriangleAlert,
    tint: AMBER,
    bell: true,
  },
  device_offline: {
    label: 'Device offline',
    details: 'The device stopped reporting. Check its power and Wi-Fi.',
    severity: 'warning',
    icon: WifiOff,
    tint: SLATE,
    bell: true,
  },
  lpg_refilled: {
    label: 'Cylinder refilled',
    details: 'A full cylinder is on the scale.',
    severity: 'info',
    icon: RefreshCw,
    tint: SKY,
    bell: true,
  },
  scale_flat: {
    label: 'Cylinder upright',
    details: 'The cylinder is upright again.',
    severity: 'info',
    icon: CircleCheck,
    tint: EMERALD,
    bell: false,
  },
  device_online: {
    label: 'Device online',
    details: 'The device is reporting again.',
    severity: 'info',
    icon: Wifi,
    tint: EMERALD,
    bell: false,
  },
}

export function eventMeta(type) {
  return EVENT_META[type] ?? { label: type, details: '', severity: 'info', icon: Bell, tint: SLATE, bell: false }
}

export const bellEvents = (events) => events.filter((event) => eventMeta(event.type).bell)

export const isNewer = (event, since) => since === null || event.occurredAt > since
