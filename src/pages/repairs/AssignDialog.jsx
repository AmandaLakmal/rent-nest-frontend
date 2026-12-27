import { assignWorker } from '../../api/repairs'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import SelectField from '../../components/form/SelectField'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'
import { required } from '../../utils/rules'

/** Mount it only while it is open. */
export default function AssignDialog({ repair, onClose, onSaved }) {
  const { data, error, refetch } = useApi('/api/maintenance/options')
  const workers = data?.workers.filter((w) => w.id !== repair.worker?.id) ?? []
  const form = useForm({ workerId: '' }, { workerId: required('Choose a worker') })
  const submit = form.handleSubmit(async ({ workerId }) => {
    const saved = await assignWorker(repair.id, Number(workerId))
    onSaved(`${saved.worker.fullName} has the job now`)
  })
  return (
    <AppDialog open onClose={onClose} title={repair.worker ? 'Change the worker' : 'Assign a worker'}>
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={1} /> : workers.length === 0 ? (
        <>
          <p>{repair.worker ? 'There is no other worker to choose.' : 'There are no workers yet.'} An admin can invite workers on the Users page.</p>
          <div className="mt-6 flex justify-end"><AppButton variant="soft" onClick={onClose}>Close</AppButton></div>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5 text-ink">
          <FormError>{form.formError}</FormError>
          <SelectField label="Worker" emptyLabel="Choose a worker" options={workers.map((w) => ({ value: String(w.id), label: w.fullName }))} hint="They get an email with the address." {...form.field('workerId')} />
          <div className="flex flex-wrap justify-end gap-3">
            <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
            <AppButton type="submit" loading={form.saving}>Assign</AppButton>
          </div>
        </form>
      )}
    </AppDialog>
  )
}
