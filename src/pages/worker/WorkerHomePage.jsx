import { useSearchParams } from 'react-router'
import RepairList from '../../components/domain/RepairList'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import FilterTabs from '../../components/navigation/FilterTabs'
import Pagination from '../../components/navigation/Pagination'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { usePageParam } from '../../hooks/usePageParam'
import { useTour } from '../../hooks/useTour'

export default function WorkerHomePage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const page = usePageParam()
  const filter = params.get('show') === 'DONE' ? 'DONE' : 'WORKING'
  const { data, error, refetch } = useApi(`/api/maintenance?filter=${filter}&page=${page}`)
  const jobs = data?.totalItems
  const showTour = useTour('worker-home', filter === 'WORKING' && jobs > 0)
  const text = filter === 'WORKING' && jobs > 0 ? `You have ${jobs} ${jobs === 1 ? 'job' : 'jobs'} to do. Urgent ones are first.` : 'Your repair jobs.'
  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(' ')[0]}`} text={text} onHelp={filter === 'WORKING' && jobs > 0 ? showTour : undefined} />
      <FilterTabs label="Jobs to show" options={[['WORKING', 'To do'], ['DONE', 'Done']]} value={filter} onChange={(value) => setParams({ show: value })} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : jobs === 0 ? (
        <EmptyState title={filter === 'DONE' ? 'No finished jobs yet' : 'Nothing to do now'} text={filter === 'DONE' ? 'Jobs you finish are kept here.' : 'New jobs appear here, and you get an email.'} />
      ) : (
        <>
          <div data-tour="job" className="rounded-card bg-surface px-5 py-2 shadow-card"><RepairList repairs={data.items} path="/worker/jobs" /></div>
          <Pagination data={data} />
        </>
      )}
    </>
  )
}
