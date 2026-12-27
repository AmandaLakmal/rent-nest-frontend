import { formatDate } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import PaymentStatusBadge from './PaymentStatusBadge'

/** Every slip and online payment of one bill, the newest first. */
export default function PaymentHistory({ payments }) {
  return (
    <ul className="divide-y divide-line">
      {payments.toReversed().map((p) => (
        <li key={p.id} className="py-4 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="font-semibold">
              {formatRupees(p.amount)} <span className="font-normal text-muted">{p.method === 'SLIP' ? 'by bank slip' : 'online'}</span>
            </p>
            <PaymentStatusBadge status={p.status} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {p.paidOn ? `Paid on ${formatDate(p.paidOn)}` : `Started on ${formatDate(p.createdAt)}`}
            {p.reviewedBy && `, checked by ${p.reviewedBy}`}
          </p>
          {p.rejectionReason && <p className="mt-2 rounded-control bg-late px-4 py-3 break-words text-on-late">{p.rejectionReason}</p>}
          {p.slipUrl && <a href={p.slipUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">Open the slip</a>}
        </li>
      ))}
    </ul>
  )
}
