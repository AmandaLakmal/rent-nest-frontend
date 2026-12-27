import { ChevronRight, FilePlus2 } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import LeaseStatusBadge from '../../components/domain/LeaseStatusBadge'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import FilterTabs from '../../components/navigation/FilterTabs'
import Pagination from '../../components/navigation/Pagination'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { formatDate } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const FILTERS = [['ALL', 'All'], ['ACTIVE', 'Active'], ['DRAFT', 'Drafts'], ['ENDED', 'Ended'], ['TERMINATED', 'Ended early']]

export default function LeasesPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const page = usePageParam()
  const status = FILTERS.some(([value]) => value === params.get('status')) ? params.get('status') : 'ALL'
  const { data, error, refetch } = useApi(`/api/leases?page=${page}${status === 'ALL' ? '' : `&status=${status}`}`)
  const none = data?.totalItems === 0
  return (
    <>
      <PageHeader
        title="Leases"
        text="Who rents what, for how long and for how much."
        action={!(none && status === 'ALL') && (
          <AppButton to="/landlord/leases/new" className="w-full sm:w-auto">
            <FilePlus2 size={20} aria-hidden="true" />
            Create a lease
          </AppButton>
        )}
      />
      <FilterTabs label="Status" options={FILTERS} value={status} onChange={(value) => setParams({ status: value })} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : none ? (
        status === 'ALL'
          ? <EmptyState title="No leases yet" text="A lease connects a tenant to a unit, with the dates and the rent." actionLabel="Create a lease" onAction={() => navigate('/landlord/leases/new')} />
          : <EmptyState title="Nothing here" text="No leases have this status." />
      ) : (
        <>
          <ul className="space-y-3">
            {data.items.map((l) => (
              <li key={l.id}>
                <Link to={`/landlord/leases/${l.id}`} className="flex items-center gap-4 rounded-card bg-surface p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-dialog">
                  <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center">
                    <span className="min-w-0">
                      <span className="block text-lg font-semibold break-words">{l.tenantName}</span>
                      <span className="block break-words text-muted">{l.unitName}, {l.propertyName}</span>
                    </span>
                    <span>
                      <span className="block font-semibold">{formatRupees(l.rent)} <span className="font-normal text-muted">a month</span></span>
                      <span className="block text-sm text-muted">{formatDate(l.startDate)} to {formatDate(l.endDate)}</span>
                    </span>
                    <span><LeaseStatusBadge status={l.status} endingOn={l.endingEarly && l.endDate} /></span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Pagination data={data} />
        </>
      )}
    </>
  )
}
