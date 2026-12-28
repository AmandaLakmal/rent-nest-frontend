import { Building2, ChevronRight, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import Pagination from '../../components/navigation/Pagination'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { placeName } from '../../utils/districts'

function summary({ units, available, occupied }) {
  if (units === 0) return 'No units yet'
  const unlisted = units - available - occupied
  return [`${units} ${units === 1 ? 'unit' : 'units'}`, occupied && `${occupied} occupied`, available && `${available} available`, unlisted && `${unlisted} not listed`]
    .filter(Boolean).join(' · ')
}

export default function PropertiesPage() {
  const page = usePageParam()
  const navigate = useNavigate()
  const { data, error, refetch } = useApi(`/api/properties?page=${page}`)
  const empty = data?.totalItems === 0
  return (
    <>
      <PageHeader
        title="Properties"
        text="Buildings and houses, with the units you rent out."
        action={!empty && (
          <AppButton to="/landlord/properties/new" className="w-full sm:w-auto">
            <Plus size={20} aria-hidden="true" />
            Add a property
          </AppButton>
        )}
      />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : empty ? (
        <EmptyState title="No properties yet" text="Add your first property. Then add the units you rent out." actionLabel="Add a property" onAction={() => navigate('/landlord/properties/new')} />
      ) : (
        <>
          <ul className="grid gap-4 md:grid-cols-2">
            {data.items.map((p) => (
              <li key={p.id}>
                <Link to={`/landlord/properties/${p.id}`} className="flex h-full items-center gap-4 rounded-card bg-surface p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-dialog">
                  <span className="grid size-12 shrink-0 place-items-center rounded-control bg-soft text-primary"><Building2 size={24} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold break-words">{p.name}</span>
                    <span className="block text-muted">{placeName(p)}</span>
                    <span className="mt-1 block">{summary(p)}</span>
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
