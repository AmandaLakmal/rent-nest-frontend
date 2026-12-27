import { ChevronRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import BillList from '../../components/domain/BillList'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import FilterTabs from '../../components/navigation/FilterTabs'
import Pagination from '../../components/navigation/Pagination'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { formatDate, formatMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const FILTERS = [['OPEN', 'To pay'], ['LATE', 'Late'], ['PAID', 'Paid'], ['ALL', 'All']]
const NOTHING = {
  OPEN: ['Nothing to collect', 'Every bill is paid.'],
  LATE: ['No late bills', 'Everyone is on time.'],
  PAID: ['No paid bills yet', 'A bill moves here when it is paid in full.'],
  ALL: ['No bills yet', 'RentNest makes the first bill when you activate a lease.'],
}

function SlipsToCheck() {
  const { data, error, refetch } = useApi('/api/payments?status=PENDING&size=50')
  return (
    <Card title={data?.totalItems ? `Slips to check (${data.totalItems})` : 'Slips to check'}>
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={1} /> : data.items.length === 0 ? (
        <p className="text-muted">Nothing is waiting for you. New bank slips appear here.</p>
      ) : (
        <ul className="divide-y divide-line">
          {data.items.map(({ payment, bill }) => (
            <li key={payment.id}>
              <Link to={`/landlord/payments/${payment.id}`} className="-mx-3 flex items-center gap-3 rounded-control px-3 py-4 transition hover:bg-soft">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-words">{bill.tenantName} paid {formatRupees(payment.amount)}</span>
                  <span className="block text-sm break-words text-muted">{bill.unitName}, {formatMonth(bill.period)}. Paid on {formatDate(payment.paidOn)}</span>
                </span>
                <span className="font-semibold text-primary">Check</span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function PaymentsPage() {
  const [params, setParams] = useSearchParams()
  const page = usePageParam()
  const filter = FILTERS.some(([value]) => value === params.get('bills')) ? params.get('bills') : 'OPEN'
  const summary = useApi('/api/invoices/summary')
  const { data, error, refetch } = useApi(`/api/invoices?page=${page}${filter === 'ALL' ? '' : `&filter=${filter}`}`)
  const [title, text] = NOTHING[filter]
  return (
    <>
      <PageHeader title="Payments" text={Number(summary.data?.owed) > 0 ? `${formatRupees(summary.data.owed)} is still to be paid by your tenants.` : 'Bank slips and monthly bills.'} />
      <SlipsToCheck />
      <Card title="Bills">
        <FilterTabs label="Bills to show" options={FILTERS} value={filter} onChange={(value) => setParams({ bills: value })} />
        {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.totalItems === 0 ? <EmptyState title={title} text={text} /> : (
          <>
            <BillList bills={data.items} path="/landlord/bills" showTenant />
            <Pagination data={data} />
          </>
        )}
      </Card>
    </>
  )
}
