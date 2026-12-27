import { ChevronRight, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate } from '../../utils/dates'
import { urgencyLabel } from '../../utils/repairs'
import RepairStatusBadge from './RepairStatusBadge'

/** Rows that open a repair. `showWorker` is for staff. */
export default function RepairList({ repairs, path, showWorker = false }) {
  return (
    <ul className="divide-y divide-line">
      {repairs.map((r) => (
        <li key={r.id}>
          <Link to={`${path}/${r.id}`} className="-mx-3 flex items-center gap-3 rounded-control px-3 py-4 transition hover:bg-soft">
            <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <span className="min-w-0">
                <span className="block font-semibold break-words">{r.title}</span>
                <span className="block text-sm break-words text-muted">
                  {r.unitName}, {r.propertyName}. {showWorker && r.workerName ? r.workerName : `Reported on ${formatDate(r.createdAt)}`}
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-3">
                {r.urgency === 'URGENT' && r.status !== 'CLOSED' && r.status !== 'FIXED' && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-danger"><TriangleAlert size={15} aria-hidden="true" />{urgencyLabel(r.urgency)}</span>
                )}
                <RepairStatusBadge status={r.status} />
              </span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
