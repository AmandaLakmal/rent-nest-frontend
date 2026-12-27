import { useState } from 'react'
import { addDeduction } from '../../api/leases'
import FieldShell from '../../components/form/FieldShell'
import FormError from '../../components/form/FormError'
import MoneyField from '../../components/form/MoneyField'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useForm } from '../../hooks/useForm'
import { formatRupees } from '../../utils/money'
import { preparePhoto } from '../../utils/photos'
import { money, required } from '../../utils/rules'

/** Mount it only while it is open. */
export default function DeductionDialog({ leaseId, left, onClose, onSaved }) {
  const [file, setFile] = useState(null)
  const form = useForm({ amount: '', reason: '' }, { amount: money, reason: required('Write the reason') })
  const submit = form.handleSubmit(async (values) => {
    await addDeduction(leaseId, { ...values, file: file && (await preparePhoto(file)) })
    onSaved(`${formatRupees(values.amount)} is taken from the deposit`)
  })
  return (
    <AppDialog open onClose={onClose} title="Add a deduction">
      <form onSubmit={submit} noValidate className="space-y-5 text-ink">
        <p className="text-muted">{formatRupees(left)} of the deposit is left. The tenant sees the amount, the reason and the photo.</p>
        <FormError>{form.formError}</FormError>
        <MoneyField label="Amount" {...form.field('amount')} />
        <TextField label="Reason" hint="For example, broken kitchen window." maxLength={200} {...form.field('reason')} />
        <FieldShell label="Photo" optional hint="A photo of the damage or the receipt.">
          {(shared) => (
            <input
              {...shared}
              type="file"
              accept="image/jpeg,image/png"
              onChange={(e) => setFile(e.target.files[0] ?? null)}
              className="w-full text-sm file:mr-3 file:h-11 file:cursor-pointer file:rounded-control file:border-0 file:bg-soft file:px-4 file:font-semibold file:text-primary"
            />
          )}
        </FieldShell>
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>Add deduction</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}
