import { Cylinder } from 'lucide-react'

export default function DeviceHeading({ label, title, children }) {
  if (!label) return null
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-500 shadow-xs ring-1 ring-slate-200">
          <Cylinder className="size-5" aria-hidden="true" />
        </span>
        <h1 className="min-w-0 truncate text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {label}
          <span className="sr-only"> · {title}</span>
        </h1>
      </div>
      {children}
    </div>
  )
}
