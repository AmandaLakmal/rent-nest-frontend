import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { removeSharedBill } from '../../api/utilities'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import Pagination from '../../components/navigation/Pagination'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { useToast } from '../../hooks/useToast'
import { formatMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import { splitText, utilityLabel } from '../../utils/utilities'

export default function SharedBillsPage() {
  const page = usePageParam()
  const toast = useToast()
  const { data, error, refetch } = useApi(`/api/utility-bills?page=${page}`)
  const [removing, setRemoving] = useState(null)
  const close = () => setRemoving(null)
  const remove = async () => {
    await removeSharedBill(removing.id)
    close()
    toast('Shared bill removed')
    refetch()
  }
  return (
    <>
      <PageHeader title="Shared bills" text="Electricity and water that tenants pay together." action={<AppButton to="/landlord/utilities/new" className="w-full sm:w-auto"><Plus size={20} aria-hidden="true" />Share a bill</AppButton>} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.items.length === 0 ? (
        <EmptyState title="No shared bills yet" text="Enter an electricity or water bill, and RentNest adds each tenant's part to their rent bill." />
      ) : (
        <>
          {data.items.map((b) => (
            <Card
              key={b.id}
              title={`${utilityLabel(b.type)}, ${formatMonth(b.period)}`}
              action={(
                <button type="button" onClick={() => setRemoving(b)} aria-label={`Remove the ${utilityLabel(b.type).toLowerCase()} bill for ${formatMonth(b.period)}, ${b.propertyName}`} className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-primary transition hover:bg-soft">
                  <Trash2 size={18} aria-hidden="true" />Remove
                </button>
              )}
            >
              <p className="mb-3 break-words"><strong>{formatRupees(b.amount)}</strong> for {b.propertyName}. {splitText(b.splitMethod)}.</p>
              <ul className="divide-y divide-line border-t border-line">
                {b.shares.map((s) => (
                  <li key={s.leaseId} className="flex flex-wrap items-center justify-between gap-x-6 py-2">
                    <span className="min-w-0"><span className="font-semibold break-words">{s.tenantName}</span>, <span className="text-muted">{s.unitName}</span></span>
                    <span className="flex flex-wrap items-center gap-x-4">
                      <span className="font-semibold">{formatRupees(s.amount)}</span>
                      {s.invoiceId ? <TextLink to={`/landlord/bills/${s.invoiceId}`} aria-label={`Open the bill of ${s.tenantName}`}>Open bill</TextLink> : <span className="text-sm text-muted">Goes on the next bill</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <Pagination data={data} />
        </>
      )}
      {removing && (
        <ConfirmDialog title="Remove this shared bill?" action="Remove shared bill" onClose={close} onConfirm={remove}>
          Every tenant&apos;s part is taken off their bill. This works only until one of them has paid.
        </ConfirmDialog>
      )}
    </>
  )
}
