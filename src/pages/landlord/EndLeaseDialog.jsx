import { endLease } from '../../api/leases'
import FormError from '../../components/form/FormError'
import TextAreaField from '../../components/form/TextAreaField'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useForm } from '../../hooks/useForm'
import { formatDate, today } from '../../utils/dates'
import { required } from '../../utils/rules'

/** Mount it only while it is open. */
export default function EndLeaseDialog({ lease, onClose, onSaved }) {
  const { started, startDate, endDate } = lease
  const form = useForm(
    { lastDay: started ? (today() < endDate ? today() : endDate) : '', reason: '' },
    { reason: required('Write the reason'), ...(started && { lastDay: required('Choose the last day') }) },
  )
  const submit = form.handleSubmit(async (values) => {
    const saved = await endLease(lease.id, { ...values, lastDay: values.lastDay || null })
    onSaved(saved.status === 'ACTIVE' ? `The lease now ends on ${formatDate(saved.endDate)}` : started ? 'The lease has ended' : 'The lease is cancelled')
  })
  return (
    <AppDialog open onClose={onClose} title={started ? 'End this lease early?' : 'Cancel this lease?'}>
      <form onSubmit={submit} noValidate className="space-y-5 text-ink">
        <p className="text-muted">
          {started
            ? 'The lease stays active until its last day has passed. After that, the unit is free but not listed, so you can prepare it first. The rent of the last month is charged by days.'
            : `This lease has not started yet. It begins on ${formatDate(startDate)}. Cancelling frees the unit at once.`}
        </p>
        <FormError>{form.formError}</FormError>
        {started && <TextField label="Last day" type="date" min={startDate} max={endDate} {...form.field('lastDay')} />}
        <TextAreaField label="Reason" hint="The tenant can see this." rows={2} maxLength={300} {...form.field('reason')} />
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Keep the lease</AppButton>
          <AppButton type="submit" loading={form.saving}>{started ? 'End the lease' : 'Cancel the lease'}</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}
