import { Trash2 } from 'lucide-react'
import { formatDate } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

/** What was held, what was taken and what is left. `onRemove` is given only to staff who may change it. */
export default function DepositSummary({ deposit, onRemove }) {
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {[['Deposit', deposit.deposit], ['Deductions', deposit.deducted], ['Left to give back', deposit.left]].map(([name, value]) => (
          <div key={name} className="rounded-control bg-soft p-4">
            <dt className="text-sm text-muted">{name}</dt>
            <dd className="font-heading text-2xl font-semibold">{formatRupees(value)}</dd>
          </div>
        ))}
      </dl>
      {deposit.items.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {deposit.items.map((d) => (
            <li key={d.id} className="flex items-center gap-4 py-4">
              {d.evidenceUrl && (
                <a href={d.evidenceUrl} target="_blank" rel="noreferrer" aria-label={`Open the photo for ${d.reason}`} className="shrink-0 overflow-hidden rounded-control">
                  <img src={d.evidenceUrl} alt="" loading="lazy" className="size-16 bg-soft object-cover" />
                </a>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium break-words">{d.reason}</p>
                <p className="text-sm text-muted">{d.createdBy}, {formatDate(d.createdAt)}</p>
              </div>
              <p className="font-semibold whitespace-nowrap">{formatRupees(d.amount)}</p>
              {onRemove && (
                <button type="button" aria-label={`Remove deduction: ${d.reason}`} onClick={() => onRemove(d)} className="grid size-11 shrink-0 place-items-center rounded-control text-primary transition hover:bg-soft">
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
