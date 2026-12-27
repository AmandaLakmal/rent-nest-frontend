import { useState } from 'react'
import { setManagers } from '../../api/properties'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'

/** Mount it only while it is open. */
export default function ManagersDialog({ property, onClose, onSaved }) {
  const { data, error } = useApi('/api/properties/people')
  const [chosen, setChosen] = useState(() => new Set(property.managers.map((m) => m.id)))
  const form = useForm({})
  const toggle = (id) => {
    const next = new Set(chosen)
    if (!next.delete(id)) next.add(id)
    setChosen(next)
  }
  const submit = form.handleSubmit(async () => {
    // Leaves out anybody who stopped being a manager since the list was saved.
    await setManagers(property.id, data.managers.map((m) => m.id).filter((id) => chosen.has(id)))
    onSaved('Managers updated')
  })
  return (
    <AppDialog open onClose={onClose} title={`Managers of ${property.name}`}>
      <form onSubmit={submit} className="space-y-5 text-ink">
        <p className="text-muted">Managers can work with this property, its units and its enquiries.</p>
        <FormError>{form.formError || error?.message}</FormError>
        {!data ? !error && <Skeleton rows={2} /> : data.managers.length === 0 ? (
          <p className="rounded-control bg-soft px-4 py-3">There are no property managers yet. Invite one on the Users page first.</p>
        ) : (
          <fieldset className="max-h-72 overflow-y-auto">
            <legend className="sr-only">Choose the managers</legend>
            {data.managers.map((m) => (
              <label key={m.id} className="flex min-h-12 items-center gap-3 rounded-control px-2 hover:bg-soft">
                <input type="checkbox" checked={chosen.has(m.id)} onChange={() => toggle(m.id)} className="size-5 accent-primary" />
                {m.fullName}
              </label>
            ))}
          </fieldset>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving} disabled={!data?.managers.length}>Save managers</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}
