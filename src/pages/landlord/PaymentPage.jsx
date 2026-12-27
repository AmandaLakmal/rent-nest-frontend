import { Check, FileText, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { confirmPayment, rejectPayment } from '../../api/payments'
import PaymentStatusBadge from '../../components/domain/PaymentStatusBadge'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import TextAreaField from '../../components/form/TextAreaField'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import TextLink from '../../components/ui/TextLink'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { useTour } from '../../hooks/useTour'
import { formatDate, formatDateTime, formatMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import { required } from '../../utils/rules'

function RejectDialog({ payment, onClose, onSaved }) {
  const form = useForm({ reason: '' }, { reason: required('Write the reason') })
  const submit = form.handleSubmit(async (values) => {
    await rejectPayment(payment.id, values)
    onSaved()
  })
  return (
    <AppDialog open onClose={onClose} title="Reject this slip?">
      <form onSubmit={submit} noValidate className="space-y-5 text-ink">
        <p className="text-muted">The bill stays unpaid, and the tenant can send another slip.</p>
        <FormError>{form.formError}</FormError>
        <TextAreaField label="Reason" hint="The tenant sees this. For example, the photo is not clear." rows={2} maxLength={300} {...form.field('reason')} />
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>Reject slip</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}

function Slip({ payment }) {
  if (payment.slipType === 'PDF') {
    return (
      <a href={payment.slipUrl} target="_blank" rel="noreferrer" className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-control bg-soft p-6 font-semibold text-primary hover:underline">
        <FileText size={40} aria-hidden="true" />
        Open the PDF slip
      </a>
    )
  }
  return (
    <a href={payment.slipUrl} target="_blank" rel="noreferrer" aria-label="Open the slip in full size" className="block overflow-hidden rounded-control bg-soft">
      <img src={payment.slipUrl} alt="Bank slip" className="max-h-[70vh] w-full object-contain" />
    </a>
  )
}

/** One slip beside the bill it pays. */
export default function PaymentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [dialog, setDialog] = useState(null)
  const { data, error, refetch } = useApi(`/api/payments/${id}`)
  const waiting = data?.payment.status === 'PENDING' && data.payment.method === 'SLIP'
  const showTour = useTour('review-slip', Boolean(waiting))
  const back = { to: '/landlord/payments', label: 'All payments' }
  if (!data) {
    return (
      <>
        <PageHeader title="Payment" back={back} />
        {error ? <ErrorState message={error.message} onRetry={refetch} /> : <Skeleton />}
      </>
    )
  }
  const { payment, bill, balanceAfter } = data
  const finish = (message) => {
    toast(message)
    navigate('/landlord/payments')
  }
  const confirm = async () => {
    const saved = await confirmPayment(id)
    finish(Number(saved.bill.balance) > 0 ? `Confirmed. ${formatRupees(saved.bill.balance)} is still to pay` : 'Confirmed. The bill is paid')
  }
  const facts = [
    ['Paid on', formatDate(payment.paidOn ?? payment.createdAt)],
    ['Sent', formatDateTime(payment.createdAt)],
    ['For', `${formatMonth(bill.period)}, ${bill.unitName}, ${bill.propertyName}`],
    ['Still to pay now', formatRupees(bill.balance)],
    ...(waiting ? [['Still to pay after you confirm', formatRupees(balanceAfter)]] : []),
    ...(payment.reviewedBy ? [['Checked by', `${payment.reviewedBy}, ${formatDateTime(payment.reviewedAt)}`]] : []),
    ...(payment.rejectionReason ? [['Reason', payment.rejectionReason]] : []),
  ]
  return (
    <>
      <PageHeader title={`${bill.tenantName} paid ${formatRupees(payment.amount)}`} back={back} onHelp={waiting ? showTour : undefined} />
      <div className="grid items-start gap-x-6 lg:grid-cols-2">
        {payment.slipUrl && <div data-tour="slip"><Card title="Slip"><Slip payment={payment} /></Card></div>}
        <Card title="Details" action={<PaymentStatusBadge status={payment.status} />}>
          <dl data-tour="slip-details" className="divide-y divide-line">
            {facts.map(([name, value]) => (
              <div key={name} className="flex flex-wrap justify-between gap-x-4 py-3"><dt className="text-muted">{name}</dt><dd className="font-semibold break-words">{value}</dd></div>
            ))}
          </dl>
          <p className="mt-2"><TextLink to={`/landlord/bills/${bill.id}`}>Open the bill</TextLink></p>
          {waiting && (
            <div data-tour="slip-actions" className="mt-5 grid gap-3 sm:grid-cols-2">
              <AppButton className="sm:order-2" onClick={() => setDialog('confirm')}><Check size={18} aria-hidden="true" />Confirm</AppButton>
              <AppButton variant="soft" onClick={() => setDialog('reject')}><X size={18} aria-hidden="true" />Reject</AppButton>
            </div>
          )}
        </Card>
      </div>
      {dialog === 'confirm' && (
        <ConfirmDialog title={`Did ${formatRupees(payment.amount)} arrive?`} action="Yes, confirm" onClose={() => setDialog(null)} onConfirm={confirm}>
          Check your bank account first. This cannot be undone.
        </ConfirmDialog>
      )}
      {dialog === 'reject' && <RejectDialog payment={payment} onClose={() => setDialog(null)} onSaved={() => finish('Slip rejected. The tenant can see the reason')} />}
    </>
  )
}
