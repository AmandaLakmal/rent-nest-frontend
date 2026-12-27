import { formatRupees } from '../../utils/money'

/** One amount and its parts. `parts` is [[label, amount, colour], ...]. Every amount is written, so colour is only a help. */
export default function ShareBar({ parts }) {
  const shown = parts.filter(([, amount]) => Number(amount) > 0)
  return (
    <>
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {shown.map(([label, amount, color]) => <div key={label} style={{ flex: `${Number(amount)} 1 0`, background: color }} />)}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {parts.map(([label, amount, color]) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true" className="size-3 rounded-sm" style={{ background: color }} />
              {label}
            </dt>
            <dd className="mt-0.5 text-lg font-semibold">{formatRupees(amount)}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
