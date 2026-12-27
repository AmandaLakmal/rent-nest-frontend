import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate, formatMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import BillStatusBadge from './BillStatusBadge'

/** Rows that open a bill. `showTenant` is for lists with bills of many tenants. */
export default function BillList({ bills, path, showTenant = false }) {
  return (
    <ul className="divide-y divide-line">
      {bills.map((b) => (
        <li key={b.id}>
          <Link to={`${path}/${b.id}`} className="-mx-3 flex items-center gap-3 rounded-control px-3 py-4 transition hover:bg-soft">
            <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-[1.3fr_1fr_auto] sm:items-center">
              <span className="min-w-0">
                <span className="block font-semibold break-words">{showTenant ? b.tenantName : formatMonth(b.period)}</span>
                <span className="block text-sm break-words text-muted">{showTenant ? `${b.unitName}, ${b.propertyName}` : `Due on ${formatDate(b.dueDate)}`}</span>
              </span>
              <span>
                <span className="block font-semibold">{b.status === 'PAID' ? `${formatRupees(b.total)} paid` : `${formatRupees(b.balance)} to pay`}</span>
                <span className="block text-sm text-muted">
                  {showTenant ? `${formatMonth(b.period)}, due on ${formatDate(b.dueDate)}` : b.status === 'PART_PAID' && `${formatRupees(b.paid)} of ${formatRupees(b.total)} paid`}
                </span>
              </span>
              <span><BillStatusBadge bill={b} /></span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
