import { useState } from 'react'
import { openCheckout, sendSlip, startOnlinePayment } from '../../api/payments'
import FieldShell from '../../components/form/FieldShell'
import FormError from '../../components/form/FormError'
import MoneyField from '../../components/form/MoneyField'
import TextField from '../../components/form/TextField'
import FilterTabs from '../../components/navigation/FilterTabs'
import AppButton from '../../components/ui/AppButton'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { today } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import { preparePhoto } from '../../utils/photos'
import { money, required } from '../../utils/rules'

const MAX_PDF = 5 * 1024 * 1024
const isPdf = (file) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
const slipFile = (file) => {
  if (!file) return 'Choose a photo or PDF of the slip'
  return isPdf(file) && file.size > MAX_PDF ? 'This PDF is larger than 5 MB. Send a photo of the slip instead' : undefined
}

function SlipForm({ bill, onSent }) {
  const toast = useToast()
  const form = useForm(
    { file: null, amount: String(bill.available), paidOn: today() },
    { file: slipFile, amount: money, paidOn: required('Choose the day you paid') },
  )
  const submit = form.handleSubmit(async ({ file, ...values }) => {
    await sendSlip(bill.id, { ...values, file: isPdf(file) ? file : await preparePhoto(file) })
    toast('Slip sent. Your balance changes after it is checked')
    onSent()
  })
  const { error } = form.field('file')
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormError>{form.formError}</FormError>
      <FieldShell label="Photo or PDF of your bank slip" error={error}>
        {(shared) => (
          <input
            {...shared}
            name="file"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            onChange={(e) => form.setValue('file', e.target.files[0] ?? null)}
            className="w-full rounded-control text-sm file:mr-3 file:h-12 file:cursor-pointer file:rounded-control file:border-0 file:bg-surface file:px-4 file:font-semibold file:text-primary"
          />
        )}
      </FieldShell>
      <MoneyField label="Amount you paid" {...form.field('amount')} />
      <TextField label="Day you paid" type="date" max={today()} {...form.field('paidOn')} />
      <AppButton type="submit" className="w-full" loading={form.saving}>Send slip</AppButton>
    </form>
  )
}

function OnlineForm({ bill }) {
  const form = useForm({ amount: String(bill.available) }, { amount: money })
  const submit = form.handleSubmit(async (values) => openCheckout(await startOnlinePayment(bill.id, values)))
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormError>{form.formError}</FormError>
      <MoneyField label="Amount to pay" {...form.field('amount')} />
      <p>You will go to PayHere, a secure payment page. RentNest never sees your card number.</p>
      <AppButton type="submit" className="w-full" loading={form.saving}>Continue to PayHere</AppButton>
    </form>
  )
}

export default function PayPanel({ invoice: { bill, onlinePayment }, onSent }) {
  const [way, setWay] = useState('SLIP')
  if (Number(bill.balance) === 0) return null
  return (
    <div data-tour="pay" className="rounded-control bg-soft p-5">
      <h3 className="mb-4 text-xl">Pay this bill</h3>
      {Number(bill.waiting) > 0 && (
        <p role="status" className="mb-4 rounded-control bg-wait px-4 py-3 text-on-wait">
          Your slip for {formatRupees(bill.waiting)} is being checked. {Number(bill.available) > 0 && `You can still pay the other ${formatRupees(bill.available)}.`}
        </p>
      )}
      {Number(bill.available) > 0 && (
        <>
          {onlinePayment && <FilterTabs label="Way to pay" options={[['SLIP', 'Upload a slip'], ['ONLINE', 'Pay online']]} value={way} onChange={setWay} />}
          {way === 'SLIP' ? <SlipForm key={bill.available} bill={bill} onSent={onSent} /> : <OnlineForm key={bill.available} bill={bill} />}
        </>
      )}
    </div>
  )
}
