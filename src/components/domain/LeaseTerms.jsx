import { formatDate, ordinal } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`

function lateFee({ lateFee: fee, lateGraceDays }) {
  if (Number(fee) === 0) return 'None'
  return lateGraceDays > 0 ? `${formatRupees(fee)}, after ${days(lateGraceDays)} extra` : formatRupees(fee)
}

/** The dates, money and clauses of a lease, for staff and tenants. */
export default function LeaseTerms({ lease }) {
  const facts = [
    ['First day', formatDate(lease.startDate)],
    ['Last day', formatDate(lease.endDate)],
    ['Monthly rent', formatRupees(lease.rent)],
    ['Rent is due', `${ordinal(lease.dueDay)} of each month`],
    ['Deposit', formatRupees(lease.deposit)],
    ['Late fee', lateFee(lease)],
    ['People living there', lease.occupants],
  ]
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt className="text-sm text-muted">{name}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-7 mb-3 text-xl">Clauses</h3>
      {lease.clauses.length === 0 ? <p className="text-muted">No clauses were written.</p> : (
        <ol className="max-w-prose list-decimal space-y-2 pl-6 marker:font-semibold">
          {lease.clauses.map((text, i) => <li key={i} className="pl-1 break-words whitespace-pre-line">{text}</li>)}
        </ol>
      )}
    </>
  )
}
