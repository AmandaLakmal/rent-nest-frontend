import { useId } from 'react'

export default function SelectField({ label, value, onChange, options, emptyLabel }) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-1 basis-36 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-control border border-input bg-surface px-2.5 text-ink"
      >
        <option value="">{emptyLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
