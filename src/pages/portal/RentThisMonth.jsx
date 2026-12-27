import { TrendingUp } from 'lucide-react'
import ShareBar from '../../components/charts/ShareBar'
import BillList from '../../components/domain/BillList'
import Card from '../../components/layout/Card'
import TextLink from '../../components/ui/TextLink'
import { formatMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const timing = (days) => (days === 0 ? 'on time' : `${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} ${days > 0 ? 'late' : 'early'}`)

/** Tenants who paid each of their last three bills later than the one before. */
export function LateWarnings({ warnings }) {
  if (warnings.length === 0) return null
  return (
    <Card title="Paying later each month">
      <p className="-mt-3 mb-4 text-muted">A friendly message now can stop a late bill.</p>
      <ul className="divide-y divide-line">
        {warnings.map((w) => (
          <li key={w.leaseId} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <TrendingUp size={22} className="mt-2.5 shrink-0 text-danger" aria-hidden="true" />
            <div className="min-w-0">
              <TextLink to={`/landlord/leases/${w.leaseId}`}>{w.tenantName}</TextLink>
              <p className="break-words">{w.unitName}, {w.propertyName}</p>
              <p className="text-sm text-muted">Last three bills: {w.daysLate.map(timing).join(', then ')}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** The rent of this month, and the bills that are still open. */
export default function RentThisMonth({ report }) {
  const month = formatMonth(report.month)
  if (report.bills === 0) return null
  return (
    <>
      <Card title={`Rent for ${month}`} tour="rent-month">
        <p className="font-heading text-3xl font-semibold sm:text-5xl">{formatRupees(report.paid)}</p>
        <p className="mt-1.5 mb-6 text-muted">paid of {formatRupees(report.billed)}</p>
        <ShareBar parts={[
          ['Paid', report.paid, 'var(--rn-primary)'],
          ['Slips to check', report.waiting, 'var(--rn-accent)'],
          ['Not due yet', report.toCome, 'var(--rn-input-border)'],
          ['Late', report.late, 'var(--rn-chart-late)'],
        ]} />
      </Card>
      <Card title="Who has not paid" tour="who-owes" action={report.openBills > report.open.length && <TextLink to="/landlord/payments">See all {report.openBills}</TextLink>}>
        {report.openBills === 0 ? <p>Everyone has paid for {month}.</p> : <BillList bills={report.open} path="/landlord/bills" showTenant />}
      </Card>
    </>
  )
}
