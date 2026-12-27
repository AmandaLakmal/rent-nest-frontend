import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import BillLines from '../../components/domain/BillLines'
import BillList from '../../components/domain/BillList'
import BillStatusBadge from '../../components/domain/BillStatusBadge'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import FilterTabs from '../../components/navigation/FilterTabs'
import { useApi } from '../../hooks/useApi'
import { formatDate, formatMonth } from '../../utils/dates'
import PayPanel from './PayPanel'

function OpenBill({ id, onChanged, onReady }) {
  const { data, error, refetch } = useApi(`/api/invoices/${id}`)
  const ready = Boolean(data)
  useEffect(() => { if (ready) onReady() }, [ready, onReady])
  if (error) return <ErrorState message={error.message} onRetry={refetch} />
  if (!data) return <Skeleton />
  const { bill, payments } = data
  const rejected = payments.at(-1)?.status === 'REJECTED' && payments.at(-1)
  return (
    <Card tour="your-bill" title={`Your ${formatMonth(bill.period)} bill`} action={<BillStatusBadge bill={bill} />}>
      <p className="-mt-3 mb-4 text-muted">{bill.unitName}. {bill.late ? 'It was due' : 'Due'} on {formatDate(bill.dueDate)}.</p>
      {rejected && (
        <p role="status" className="mb-4 rounded-control bg-late px-4 py-3 break-words text-on-late">
          Your last slip was rejected: {rejected.rejectionReason}
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <BillLines invoice={data} />
        <PayPanel invoice={data} onSent={() => { refetch(); onChanged() }} />
      </div>
    </Card>
  )
}

/** Bills to pay, the oldest first, then the paid ones. `onReady` is called when they are on the screen. */
export default function TenantBills({ onChanged, onReady }) {
  const [params, setParams] = useSearchParams()
  const open = useApi('/api/invoices?filter=OPEN&size=50')
  const paid = useApi('/api/invoices?filter=PAID&size=60')
  const error = open.error ?? paid.error
  const nothingToPay = Boolean(paid.data) && open.data?.items.length === 0
  useEffect(() => { if (nothingToPay) onReady() }, [nothingToPay, onReady])
  if (error) return <ErrorState message={error.message} onRetry={() => { open.refetch(); paid.refetch() }} />
  if (!open.data || !paid.data) return <Skeleton />
  const bills = open.data.items
  const current = bills.find((b) => String(b.id) === params.get('bill')) ?? bills[0]
  const several = new Set(bills.map((b) => b.leaseId)).size > 1
  return (
    <>
      {bills.length > 1 && (
        <FilterTabs
          label="Bill to pay"
          options={bills.map((b) => [b.id, several ? `${formatMonth(b.period)}, ${b.unitName}` : formatMonth(b.period)])}
          value={current.id}
          onChange={(id) => setParams({ bill: id }, { replace: true, preventScrollReset: true })}
        />
      )}
      {current && <OpenBill key={current.id} id={current.id} onChanged={onChanged} onReady={onReady} />}
      {paid.data.items.length > 0 && <Card title="Paid bills"><BillList bills={paid.data.items} path="/tenant/bills" /></Card>}
    </>
  )
}
