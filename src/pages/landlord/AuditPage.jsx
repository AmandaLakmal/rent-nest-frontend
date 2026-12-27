import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import Pagination from '../../components/navigation/Pagination'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { formatDateTime } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const sentences = {
  DEDUCTION_ADDED: (e) => <>took {formatRupees(e.newValue)} from the deposit of <strong className="font-semibold">{e.entityName}</strong></>,
  DEDUCTION_REMOVED: (e) => <>removed a deposit deduction of {formatRupees(e.oldValue)} from <strong className="font-semibold">{e.entityName}</strong></>,
  PAYMENT_CONFIRMED: (e) => <>confirmed a slip of {formatRupees(e.newValue)} from <strong className="font-semibold">{e.entityName}</strong></>,
  PAYMENT_REJECTED: (e) => <>rejected a slip of {formatRupees(e.newValue)} from <strong className="font-semibold">{e.entityName}</strong></>,
  RENT_CHANGED: (e) => <>changed the rent of <strong className="font-semibold">{e.entityName}</strong> from {formatRupees(e.oldValue)} to {formatRupees(e.newValue)}</>,
}

export default function AuditPage() {
  const page = usePageParam()
  const { data, error, refetch } = useApi(`/api/audit-logs?page=${page}`)
  return (
    <>
      <PageHeader title="Audit log" text="Important changes to money. Nobody can edit or delete this list." />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.items.length === 0 ? (
        <EmptyState title="Nothing recorded yet" text="Rent changes, checked slips and deposit deductions appear here." />
      ) : (
        <>
          <ol className="divide-y divide-line rounded-card bg-surface shadow-card">
            {data.items.map((e) => (
              <li key={e.id} className="px-5 py-4">
                <p className="break-words"><strong className="font-semibold">{e.userName}</strong> {sentences[e.action](e)}</p>
                <p className="mt-1 text-sm text-muted">{formatDateTime(e.createdAt)}</p>
              </li>
            ))}
          </ol>
          <Pagination data={data} />
        </>
      )}
    </>
  )
}
