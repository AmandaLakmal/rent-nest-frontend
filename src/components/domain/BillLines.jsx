import { formatDate } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const row = 'flex justify-between gap-4 border-b border-line py-3'

/** What was charged, what was paid and what is left. The backend works out every amount. */
export default function BillLines({ invoice: { bill, lines, payments } }) {
  return (
    <dl>
      {lines.map((l, i) => (
        <div key={i} className={row}><dt className="break-words">{l.description}</dt><dd className="whitespace-nowrap">{formatRupees(l.amount)}</dd></div>
      ))}
      {payments.filter((p) => p.status === 'CONFIRMED').map((p) => (
        <div key={p.id} className={row}><dt>Paid on {formatDate(p.paidOn)}</dt><dd className="whitespace-nowrap">− {formatRupees(p.amount)}</dd></div>
      ))}
      <div className="flex items-baseline justify-between gap-4 pt-4 font-semibold">
        <dt>Still to pay</dt>
        <dd className="font-heading text-3xl whitespace-nowrap">{formatRupees(bill.balance)}</dd>
      </div>
    </dl>
  )
}
