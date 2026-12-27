import { useState } from 'react'
import { moveRepair } from '../../api/repairs'
import FormError from '../../components/form/FormError'
import MoneyField from '../../components/form/MoneyField'
import TextAreaField from '../../components/form/TextAreaField'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useForm } from '../../hooks/useForm'
import { required } from '../../utils/rules'
import AssignDialog from './AssignDialog'

/** Mount it only while it is open. */
function ReasonDialog({ title, text, label, action, onClose, onSave }) {
  const form = useForm({ note: '' }, { note: required('Write the reason') })
  return (
    <AppDialog open onClose={onClose} title={title}>
      <form onSubmit={form.handleSubmit(onSave)} noValidate className="space-y-5 text-ink">
        <p className="text-muted">{text}</p>
        <FormError>{form.formError}</FormError>
        <TextAreaField label={label} rows={3} maxLength={300} {...form.field('note')} />
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>{action}</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}

function FixedDialog({ cost, onClose, onSave }) {
  const form = useForm({ cost: cost == null ? '' : String(cost) })
  return (
    <AppDialog open onClose={onClose} title="Is the work finished?">
      <form onSubmit={form.handleSubmit((v) => onSave({ cost: v.cost === '' || v.cost === '.' ? null : v.cost }))} noValidate className="space-y-5 text-ink">
        <p className="text-muted">The person who reported it can check the work, and open the job again if something is still wrong.</p>
        <FormError>{form.formError}</FormError>
        <MoneyField label="Total cost" optional hint="Work and parts. The tenant does not see it." {...form.field('cost')} />
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>Mark as fixed</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}

/** The next step of a repair for this user. The backend checks every step again. */
export default function RepairActions({ repair, role, onChanged }) {
  const [dialog, setDialog] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const { status } = repair
  const staff = role !== 'TENANT' && role !== 'WORKER'
  const close = () => setDialog(null)
  const move = async (values, message) => {
    await moveRepair(repair.id, values)
    close()
    onChanged(message)
  }
  const moveNow = async (values, message) => {
    setSaving(true)
    setError('')
    try {
      await move(values, message)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const buttons = []
  const add = (label, onClick, variant) => buttons.push(<AppButton key={label} variant={variant} className="w-full sm:w-auto" loading={saving} onClick={onClick}>{label}</AppButton>)
  if (staff && status === 'REPORTED') add('Assign a worker', () => setDialog('assign'))
  if (role !== 'TENANT' && status === 'ASSIGNED') add('Start work', () => moveNow({ status: 'IN_PROGRESS' }, 'Work has started'), staff ? 'soft' : 'primary')
  if (role !== 'TENANT' && status === 'IN_PROGRESS') add('Mark as fixed', () => setDialog('fixed'))
  if (staff && status === 'FIXED') add('Close the repair', () => moveNow({ status: 'CLOSED' }, 'Repair closed'))
  if (staff && ['ASSIGNED', 'IN_PROGRESS'].includes(status)) add('Change the worker', () => setDialog('assign'), 'soft')
  if (role !== 'WORKER' && status === 'FIXED') add('It is not fixed', () => setDialog('reopen'), 'soft')
  if (staff && ['REPORTED', 'ASSIGNED'].includes(status)) add('No work needed', () => setDialog('dismiss'), 'soft')
  if (buttons.length === 0) return null

  return (
    <div data-tour="job-status" className="mt-6 border-t border-line pt-5">
      <FormError>{error}</FormError>
      <div className={`flex flex-wrap gap-3 ${error ? 'mt-4' : ''}`}>{buttons}</div>
      {dialog === 'assign' && <AssignDialog repair={repair} onClose={close} onSaved={(message) => { close(); onChanged(message) }} />}
      {dialog === 'fixed' && <FixedDialog cost={repair.cost} onClose={close} onSave={(v) => move({ status: 'FIXED', ...v }, 'Marked as fixed')} />}
      {dialog === 'reopen' && (
        <ReasonDialog title="Open this repair again?" text="It goes back to the same worker." label="What is still wrong?" action="Open again" onClose={close} onSave={(v) => move({ status: 'ASSIGNED', ...v }, 'The repair is open again')} />
      )}
      {dialog === 'dismiss' && (
        <ReasonDialog title="Close without a repair?" text="Use this when no work is needed. It cannot be opened again." label="Reason, which the tenant sees" action="Close the report" onClose={close} onSave={(v) => move({ status: 'CLOSED', ...v }, 'Report closed')} />
      )}
    </div>
  )
}
