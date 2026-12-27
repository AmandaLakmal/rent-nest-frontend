import { useParams } from 'react-router'
import BillLines from '../../components/domain/BillLines'
import BillStatusBadge from '../../components/domain/BillStatusBadge'
import PaymentHistory from '../../components/domain/PaymentHistory'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { formatDate, formatMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

/** One bill, for staff and for the tenant who pays it. */
export default function BillPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data, error, refetch } = useApi(`/api/invoices/${id}`)
  const tenant = user.role === 'TENANT'
  const back = tenant ? { to: '/tenant', label: 'Home' } : { to: '/landlord/payments', label: 'All payments' }
  if (!data) {
    return (
      <>
        <PageHeader title="Bill" back={back} />
        {error ? <ErrorState message={error.message} onRetry={refetch} /> : <Skeleton />}
      </>
    )
  }
  const { bill, payments } = data
  const waiting = payments.find((p) => p.status === 'PENDING')
  return (
    <>
      <PageHeader
        title={`${formatMonth(bill.period)} bill`}
        text={tenant ? `${bill.unitName}, ${bill.propertyName}` : `${bill.tenantName}, ${bill.unitName}, ${bill.propertyName}`}
        back={back}
        action={tenant
          ? Number(bill.available) > 0 && <AppButton className="w-full sm:w-auto" to={`/tenant?bill=${bill.id}`}>Pay this bill</AppButton>
          : waiting && <AppButton className="w-full sm:w-auto" to={`/landlord/payments/${waiting.id}`}>Check the slip</AppButton>}
      />
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1">
        <BillStatusBadge bill={bill} />
        <span className="text-muted">Due on {formatDate(bill.dueDate)}</span>
        {!tenant && <TextLink to={`/landlord/leases/${bill.leaseId}`}>Open the lease</TextLink>}
      </div>
      {Number(bill.overpaid) > 0 && (
        <p className="mb-6 rounded-control bg-wait px-4 py-3 text-on-wait">
          {formatRupees(bill.overpaid)} more than this bill was paid. {tenant ? 'Ask your landlord how it will be returned.' : 'Agree with the tenant how to return it.'}
        </p>
      )}
      <Card title="What it is for"><BillLines invoice={data} /></Card>
      <Card title="Payments">
        {payments.length ? <PaymentHistory payments={payments} /> : <p className="text-muted">No payments yet.</p>}
      </Card>
    </>
  )
}
