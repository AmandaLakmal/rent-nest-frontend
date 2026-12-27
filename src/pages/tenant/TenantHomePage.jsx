import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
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
import { useTour } from '../../hooks/useTour'
import { formatDate } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import AskLease from './AskLease'
import OnlineResult from './OnlineResult'
import RecordReply from './RecordReply'
import TenantBills from './TenantBills'
import TenantRepairs from './TenantRepairs'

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

export default function TenantHomePage() {
  const { user } = useAuth()
  const { data, error, refetch } = useApi('/api/leases')
  const bills = useApi('/api/invoices/summary')
  const ai = useApi('/api/ai/status')
  const [billsReady, setBillsReady] = useState(false)
  const [params] = useSearchParams()
  const [version, setVersion] = useState(0)
  const [chosen, setChosen] = useState(null)
  const leases = data?.items ?? []
  const current = chosen ?? String((leases.find((l) => l.status === 'ACTIVE') ?? leases[0])?.id ?? '')
  const showBills = useCallback(() => setBillsReady(true), [])
  const showTour = useTour('tenant-home', billsReady && !ai.loading)
  const name = user.fullName.split(' ')[0]
  const owed = Number(bills.data?.owed ?? 0)
  const { refetch: refetchOwed } = bills
  const reloadBills = useCallback(() => {
    refetchOwed()
    setVersion((v) => v + 1)
  }, [refetchOwed])
  const text = Number(bills.data?.waiting) > 0 ? `${formatRupees(bills.data.waiting)} of this is being checked.`
    : bills.data && owed === 0 && leases.length > 0 ? 'You have nothing to pay now.' : formatDate(new Date())
  return (
    <>
      <PageHeader title={owed > 0 ? `${name}, you owe ${formatRupees(owed)}` : `Hello, ${name}`} text={text} onHelp={billsReady ? showTour : undefined} />
      {params.get('payment') && <OnlineResult paymentId={params.get('payment')} onFinished={reloadBills} />}
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : leases.length === 0 ? (
        <EmptyState title="Your account is ready" text="Your lease will appear here when your landlord activates it." />
      ) : (
        <>
          <TenantBills key={version} onChanged={refetchOwed} onReady={showBills} />
          <TenantRepairs canReport={leases.some((l) => l.status === 'ACTIVE' && l.started !== false)} />
          {leases.length > 1 && (
            <FilterTabs label="Lease" value={current} onChange={setChosen} options={leases.map((l) => [String(l.id), `${l.unitName}, from ${formatDate(l.startDate)}`])} />
          )}
          {ai.data?.ready && <AskLease key={`ask-${current}`} leaseId={Number(current)} />}
          <TenantLease key={current} id={current} />
        </>
      )}
    </>
  )
}
