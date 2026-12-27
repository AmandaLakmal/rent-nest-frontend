import { useState } from 'react'
import ConditionRecords from '../../components/domain/ConditionRecords'
import DepositSummary from '../../components/domain/DepositSummary'
import LeaseStatusBadge from '../../components/domain/LeaseStatusBadge'
import LeaseTerms from '../../components/domain/LeaseTerms'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import FilterTabs from '../../components/navigation/FilterTabs'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { formatDate } from '../../utils/dates'
import RecordReply from './RecordReply'

function TenantLease({ id }) {
  const lease = useApi(`/api/leases/${id}`)
  const records = useApi(`/api/leases/${id}/inspections`)
  const deposit = useApi(`/api/leases/${id}/deductions`)
  const parts = [lease, records, deposit]
  const error = parts.find((p) => p.error)?.error
  if (error) return <ErrorState message={error.message} onRetry={() => parts.forEach((p) => p.refetch())} />
  if (parts.some((p) => !p.data)) return <Skeleton />
  const l = lease.data
  return (
    <>
      <Card title="Your lease" action={<LeaseStatusBadge status={l.status} endingOn={l.terminationReason && l.endDate} />}>
        <p className="mb-6 text-lg break-words">{l.unitName}, {l.address}</p>
        {l.terminationReason && <p className="mb-6 rounded-control bg-soft px-4 py-3 break-words">Reason for ending early: {l.terminationReason}</p>}
        <LeaseTerms lease={l} />
      </Card>
      <Card title="Condition of the unit">
        <ConditionRecords records={records.data} footer={(type, record) => <RecordReply record={record} onSaved={records.refetch} />} />
      </Card>
      <Card title="Your deposit"><DepositSummary deposit={deposit.data} /></Card>
    </>
  )
}

/** Bills, payments and repairs join this page when those features are built. */
export default function TenantHomePage() {
  const { user } = useAuth()
  const { data, error, refetch } = useApi('/api/leases')
  const [chosen, setChosen] = useState(null)
  const leases = data?.items ?? []
  const current = chosen ?? String((leases.find((l) => l.status === 'ACTIVE') ?? leases[0])?.id ?? '')
  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(' ')[0]}`} text={formatDate(new Date())} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : leases.length === 0 ? (
        <EmptyState title="Your account is ready" text="Your lease will appear here when your landlord activates it." />
      ) : (
        <>
          {leases.length > 1 && (
            <FilterTabs label="Lease" value={current} onChange={setChosen} options={leases.map((l) => [String(l.id), `${l.unitName}, from ${formatDate(l.startDate)}`])} />
          )}
          <TenantLease key={current} id={current} />
        </>
      )}
    </>
  )
}
