import { Wrench } from 'lucide-react'
import { Link } from 'react-router'
import RepairList from '../../components/domain/RepairList'
import RepairProgress from '../../components/domain/RepairProgress'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'

/** The newest open repair with its progress, then the others. */
export default function TenantRepairs({ canReport }) {
  const { data, error, refetch } = useApi('/api/maintenance?filter=ALL&size=20')
  const current = data?.items.find((r) => r.status !== 'CLOSED')
  const details = useApi(current ? `/api/maintenance/${current.id}` : null)
  const others = data?.items.filter((r) => r !== current) ?? []
  if (data?.items.length === 0 && !canReport) return null
  return (
    <Card
      title="Repairs"
      action={canReport && <AppButton variant="soft" to="/tenant/repairs/new" data-tour="report"><Wrench size={18} aria-hidden="true" />Report a problem</AppButton>}
    >
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={1} /> : data.items.length === 0 ? (
        <p className="text-muted">Is something broken? Report it here and follow the repair.</p>
      ) : (
        <>
          {current && (
            <div className={others.length ? 'mb-6 border-b border-line pb-6' : ''}>
              <h3 className="mb-4 text-xl break-words"><Link to={`/tenant/repairs/${current.id}`} className="underline-offset-4 hover:underline">{current.title}</Link></h3>
              {details.data ? <RepairProgress repair={details.data} /> : details.error ? null : <Skeleton rows={1} />}
              <p className="mt-4"><Link to={`/tenant/repairs/${current.id}`} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{current.status === 'FIXED' ? 'Check the work' : 'Open this repair'}</Link></p>
            </div>
          )}
          {others.length > 0 && <RepairList repairs={others} path="/tenant/repairs" />}
        </>
      )}
    </Card>
  )
}
