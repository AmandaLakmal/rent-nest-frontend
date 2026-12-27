import { CalendarClock } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { planRelist, renewLease } from '../../api/leases'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import Card from '../../components/layout/Card'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useToast } from '../../hooks/useToast'
import { formatDate } from '../../utils/dates'

const inDays = (days) => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`)

/** Leases that end soon and need a decision. Each one leaves this list when somebody decides. */
export default function EndingLeases({ leases, onChanged }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [dialog, setDialog] = useState(null)
  if (leases.length === 0) return null
  const close = () => setDialog(null)
  const lease = dialog?.lease
  return (
    <Card title={leases.length === 1 ? 'A lease is ending' : `${leases.length} leases are ending`}>
      <ul className="divide-y divide-line">
        {leases.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
            <div className="flex min-w-0 items-start gap-3">
              <CalendarClock size={22} className="mt-2.5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <TextLink to={`/landlord/leases/${l.id}`}>{l.tenantName}</TextLink>
                <p className="break-words">{l.unitName}, {l.propertyName}</p>
                <p className="text-sm text-muted">Ends {inDays(l.daysLeft)}, on {formatDate(l.endDate)}</p>
              </div>
            </div>
            <div className="flex w-full flex-wrap gap-3 sm:w-auto">
              <AppButton className="flex-1 sm:flex-none" aria-label={`Renew the lease of ${l.tenantName}`} onClick={() => setDialog({ type: 'renew', lease: l })}>Renew</AppButton>
              <AppButton variant="soft" className="flex-1 sm:flex-none" aria-label={`List ${l.unitName} again`} onClick={() => setDialog({ type: 'relist', lease: l })}>List again</AppButton>
            </div>
          </li>
        ))}
      </ul>
      {dialog?.type === 'renew' && (
        <ConfirmDialog title="Renew this lease?" action="Create the draft" onClose={close} onConfirm={async () => { const next = await renewLease(lease.id); toast('Check the dates and the rent, then save'); navigate(`/landlord/leases/${next.id}/edit`) }}>
          This creates a draft for {lease.tenantName} that starts the day after {formatDate(lease.endDate)}, with the same terms. You can change them before you activate it.
        </ConfirmDialog>
      )}
      {dialog?.type === 'relist' && (
        <ConfirmDialog title={`List ${lease.unitName} again?`} action="List it again" onClose={close} onConfirm={async () => { await planRelist(lease.id, true); close(); toast(`${lease.unitName} goes on the public page when the lease ends`); onChanged() }}>
          {lease.tenantName} stays until {formatDate(lease.endDate)}. The next day the unit appears on the public page by itself. You can undo this on the lease page.
        </ConfirmDialog>
      )}
    </Card>
  )
}
