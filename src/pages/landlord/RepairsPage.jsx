import { Plus } from 'lucide-react'
import { useSearchParams } from 'react-router'
import RepairList from '../../components/domain/RepairList'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import FilterTabs from '../../components/navigation/FilterTabs'
import Pagination from '../../components/navigation/Pagination'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'

const FILTERS = [['OPEN', 'All open'], ['NEW', 'Need a worker'], ['WORKING', 'With a worker'], ['FIXED', 'Fixed, to close'], ['CLOSED', 'Closed']]
const NOTHING = {
  OPEN: ['No open repairs', 'Problems that tenants report appear here.'],
  NEW: ['Every repair has a worker', 'New reports appear here.'],
  WORKING: ['No work going on', 'Jobs that a worker has appear here.'],
  FIXED: ['Nothing to close', 'Finished jobs wait here until you close them.'],
  CLOSED: ['No closed repairs yet', 'Finished repairs are kept here.'],
}

export default function RepairsPage() {
  const [params, setParams] = useSearchParams()
  const page = usePageParam()
  const filter = NOTHING[params.get('show')] ? params.get('show') : 'OPEN'
  const { data, error, refetch } = useApi(`/api/maintenance?filter=${filter}&page=${page}`)
  const [title, text] = NOTHING[filter]
  return (
    <>
      <PageHeader title="Repairs" text="Urgent problems are first." action={<AppButton to="/landlord/repairs/new" className="w-full sm:w-auto"><Plus size={20} aria-hidden="true" />Report a problem</AppButton>} />
      <FilterTabs label="Repairs to show" options={FILTERS} value={filter} onChange={(value) => setParams({ show: value })} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.items.length === 0 ? <EmptyState title={title} text={text} /> : (
        <>
          <div className="rounded-card bg-surface px-5 py-2 shadow-card sm:px-6"><RepairList repairs={data.items} path="/landlord/repairs" showWorker /></div>
          <Pagination data={data} />
        </>
      )}
    </>
  )
}
