import { CalendarX2, Megaphone, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { activateLease, deleteLease, planRelist, removeDeduction, renewLease } from '../../api/leases'
import BillList from '../../components/domain/BillList'
import ConditionRecords from '../../components/domain/ConditionRecords'
import DepositSummary from '../../components/domain/DepositSummary'
import LeaseStatusBadge from '../../components/domain/LeaseStatusBadge'
import LeaseTerms from '../../components/domain/LeaseTerms'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useApi } from '../../hooks/useApi'
import { useToast } from '../../hooks/useToast'
import { formatDate, formatMonth, today } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import DeductionDialog from './DeductionDialog'
import EndLeaseDialog from './EndLeaseDialog'

const SLUG = { MOVE_IN: 'move-in', MOVE_OUT: 'move-out' }

function Records({ lease, renewed }) {
  const { data, error, refetch } = useApi(`/api/leases/${lease.id}/inspections`)
  const footer = (type, record) => {
    if (record?.acknowledgedAt || (!record && renewed)) return null
    // A renewal shows the move-in record of the first lease.
    const to = `/landlord/leases/${record?.leaseId ?? lease.id}/records/${SLUG[type]}`
    const name = type === 'MOVE_IN' ? 'move-in' : 'move-out'
    return <AppButton variant="soft" className="mt-3 bg-surface" to={to}>{record ? `Edit ${name} record` : `Add ${name} record`}</AppButton>
  }
  return (
    <Card title="Condition of the unit">
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={2} /> : <ConditionRecords records={data} footer={footer} />}
    </Card>
  )
}

function Bills({ lease }) {
  const { data, error, refetch } = useApi(`/api/invoices?leaseId=${lease.id}&size=100`)
  return (
    <Card title="Bills">
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={2} /> : data.items.length > 0 ? <BillList bills={data.items} path="/landlord/bills" /> : (
        <p className="text-muted">No bills yet. RentNest makes one every month while the lease is active.</p>
      )}
    </Card>
  )
}

function Deposit({ lease, renewed }) {
  const { data, error, refetch } = useApi(`/api/leases/${lease.id}/deductions`, { keepPrevious: true })
  const [dialog, setDialog] = useState(null)
  const toast = useToast()
  const saved = (message) => {
    setDialog(null)
    toast(message)
    refetch()
  }
  return (
    <Card
      title="Deposit"
      action={data && !renewed && Number(data.left) > 0 && (
        <AppButton variant="soft" onClick={() => setDialog('add')}><Plus size={18} aria-hidden="true" />Add a deduction</AppButton>
      )}
    >
      {renewed && <p className="mb-4 rounded-control bg-soft px-4 py-3">This lease was renewed. The deposit is now held by the new lease.</p>}
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={2} /> : (
        <DepositSummary deposit={data} onRemove={renewed ? undefined : setDialog} />
      )}
      {dialog === 'add' && <DeductionDialog leaseId={lease.id} left={data.left} onClose={() => setDialog(null)} onSaved={saved} />}
      {dialog?.id && (
        <ConfirmDialog title="Remove this deduction?" action="Remove deduction" onClose={() => setDialog(null)} onConfirm={async () => { await removeDeduction(dialog.id); saved('Deduction removed') }}>
          {formatRupees(dialog.amount)} for “{dialog.reason}” goes back to the deposit. The audit log keeps a note of it.
        </ConfirmDialog>
      )}
    </Card>
  )
}

export default function LeasePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [dialog, setDialog] = useState(null)
  const { data: lease, error, refetch } = useApi(`/api/leases/${id}`)
  const back = { to: '/landlord/leases', label: 'All leases' }
  if (!lease) {
    return (
      <>
        <PageHeader title="Lease" back={back} />
        {error ? <ErrorState message={error.message} onRetry={refetch} /> : <Skeleton />}
      </>
    )
  }
  const { status, tenant, terminationReason, nextLeaseId } = lease
  const draft = status === 'DRAFT'
  const renewed = Boolean(nextLeaseId) && lease.nextLeaseStatus !== 'DRAFT'
  const endingEarly = status === 'ACTIVE' && Boolean(terminationReason)
  const close = () => setDialog(null)
  const quiet = 'inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-primary transition hover:bg-soft'
  return (
    <>
      <PageHeader
        title={tenant.fullName}
        text={`${lease.unitName}, ${lease.propertyName}`}
        back={back}
        action={draft ? <AppButton className="w-full sm:w-auto" onClick={() => setDialog('activate')}>Activate lease</AppButton>
          : ['ACTIVE', 'ENDED'].includes(status) && !terminationReason && !nextLeaseId && (
            <AppButton className="w-full sm:w-auto" onClick={() => setDialog('renew')}><RefreshCw size={18} aria-hidden="true" />Renew</AppButton>
          )}
      />
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1">
        <LeaseStatusBadge status={status} endingOn={endingEarly && lease.endDate} />
        {draft && <span className="text-muted">The tenant cannot see this until you activate it.</span>}
        {status === 'ACTIVE' && !lease.started && <span className="text-muted">Starts on {formatDate(lease.startDate)}</span>}
        {status === 'ACTIVE' && lease.relist && !nextLeaseId && <span className="text-muted">The unit is listed again after {formatDate(lease.endDate)}</span>}
        {terminationReason && <span className="break-words">Reason: {terminationReason}</span>}
        {nextLeaseId && <TextLink to={`/landlord/leases/${nextLeaseId}`}>{renewed ? 'Open the new lease' : 'Open the renewal draft'}</TextLink>}
        {lease.renewedFromId && <TextLink to={`/landlord/leases/${lease.renewedFromId}`}>Open the earlier lease</TextLink>}
      </div>

      <Card title="Terms">
        <LeaseTerms lease={lease} />
        {(tenant.phone || tenant.email) && (
          <p className="mt-6 border-t border-line pt-4 break-words text-muted">
            Contact: {[tenant.phone, tenant.email].filter(Boolean).join(', ')}
          </p>
        )}
        <div className="-mx-3 mt-3 flex flex-wrap">
          {draft && <button type="button" className={quiet} onClick={() => navigate(`/landlord/leases/${id}/edit`)}><Pencil size={18} aria-hidden="true" />Edit draft</button>}
          {draft && <button type="button" className={quiet} onClick={() => setDialog('delete')}><Trash2 size={18} aria-hidden="true" />Delete draft</button>}
          {status === 'ACTIVE' && !renewed && (
            <button type="button" className={quiet} onClick={() => setDialog('relist')}>
              <Megaphone size={18} aria-hidden="true" />
              {lease.relist ? 'Do not list the unit again' : 'List the unit again when it ends'}
            </button>
          )}
          {status === 'ACTIVE' && !renewed && (
            <button type="button" className={quiet} onClick={() => setDialog('end')}>
              <CalendarX2 size={18} aria-hidden="true" />
              {!lease.started ? 'Cancel lease' : endingEarly ? 'Change the last day' : 'End early'}
            </button>
          )}
        </div>
      </Card>

      {!draft && <Bills key={`${status}${lease.endDate}`} lease={lease} />}
      {!draft && <Records lease={lease} renewed={renewed} />}
      {!draft && <Deposit lease={lease} renewed={renewed} />}

      {dialog === 'activate' && (
        <ConfirmDialog title="Activate this lease?" action="Activate lease" onClose={close} onConfirm={async () => { await activateLease(id); close(); toast('The lease is active'); refetch() }}>
          {tenant.fullName} will be able to read it, and {lease.unitName} leaves the public page. After this, the terms cannot be edited.
          RentNest then makes a bill every month, starting with {formatMonth(lease.startDate > today() ? lease.startDate : today())}.
        </ConfirmDialog>
      )}
      {dialog === 'delete' && (
        <ConfirmDialog title="Delete this draft?" action="Delete draft" onClose={close} onConfirm={async () => { await deleteLease(id); toast('Draft deleted'); navigate('/landlord/leases', { replace: true }) }}>
          It cannot be brought back.
        </ConfirmDialog>
      )}
      {dialog === 'renew' && (
        <ConfirmDialog title="Renew this lease?" action="Create the draft" onClose={close} onConfirm={async () => { const next = await renewLease(id); toast('Check the dates and the rent, then save'); navigate(`/landlord/leases/${next.id}/edit`) }}>
          This creates a draft that starts the day after {formatDate(lease.endDate)}, with the same terms. You can change them before you activate it.
        </ConfirmDialog>
      )}
      {dialog === 'relist' && (
        <ConfirmDialog
          title={lease.relist ? 'Stop the new listing?' : 'List this unit again?'}
          action={lease.relist ? 'Do not list it' : 'List it again'}
          onClose={close}
          onConfirm={async () => { await planRelist(id, !lease.relist); close(); toast(lease.relist ? 'The unit stays private when the lease ends' : 'The unit is listed when the lease ends'); refetch() }}
        >
          {lease.relist ? `${lease.unitName} will stay off the public page when this lease ends on ${formatDate(lease.endDate)}.`
            : `The day after ${formatDate(lease.endDate)}, ${lease.unitName} appears on the public page by itself. Nothing changes for the tenant.`}
        </ConfirmDialog>
      )}
      {dialog === 'end' && <EndLeaseDialog lease={lease} onClose={close} onSaved={(message) => { close(); toast(message); refetch() }} />}
    </>
  )
}
