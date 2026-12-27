import { CircleAlert, Plus, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { addRoomPhoto, createRecord, deleteRoomPhoto, updateRecord } from '../../api/leases'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import LeaveGuard from '../../components/form/LeaveGuard'
import PhotoGrid from '../../components/form/PhotoGrid'
import TextAreaField from '../../components/form/TextAreaField'
import TextField from '../../components/form/TextField'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import NotFoundPage from '../public/NotFoundPage'

const TYPES = { 'move-in': ['MOVE_IN', 'Move-in record'], 'move-out': ['MOVE_OUT', 'Move-out record'] }
const STARTER_ROOMS = ['Living room', 'Bedroom', 'Kitchen', 'Bathroom']
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

const rules = {
  items: (items) => {
    if (items.length === 0) return 'Add at least one room'
    if (items.some((i) => !i.room.trim())) return 'Enter the name of every room'
    const empty = items.find((i) => !i.note.trim())
    return empty && `Describe the condition of “${empty.room}”, or remove it`
  },
}

function RecordForm({ leaseId, type, record, moveIn, onCreated }) {
  const navigate = useNavigate()
  const toast = useToast()
  // Keys keep each room's fields and photos together when another room is removed.
  const start = record
    ? record.items.map((i) => ({ ...i, key: i.id }))
    : (moveIn?.items.map((i) => i.room) ?? STARTER_ROOMS).map((room) => ({ key: room, room, note: '' }))
  const form = useForm({ items: start }, rules)
  const { items } = form.values
  const error = form.field('items').error
  const setItems = (next) => form.setValue('items', next)
  const change = (key, part) => setItems(items.map((i) => (i.key === key ? { ...i, ...part } : i)))

  const submit = form.handleSubmit(async () => {
    const body = items.map(({ id, room, note }) => ({ id: id ?? null, room, note }))
    if (record) {
      await updateRecord(record.id, body)
      form.allowLeave()
      toast('Record saved')
      navigate(`/landlord/leases/${leaseId}`)
    } else {
      await createRecord(leaseId, type, body)
      toast('Record saved. Now add photos of each room')
      onCreated()
      window.scrollTo({ top: 0 })
    }
  })

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-5">
      <LeaveGuard form={form} />
      <FormError>{form.formError}</FormError>
      {items.map((item) => {
        const before = moveIn?.items.find((i) => same(i.room, item.room))
        return (
          <section key={item.key} aria-label={item.room || 'New room'} className="space-y-4 rounded-card bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <TextField label="Room" maxLength={80} value={item.room} name={item.room.trim() ? undefined : 'items'} onChange={(room) => change(item.key, { room })} />
              </div>
              <button type="button" aria-label={`Remove ${item.room || 'this room'}${item.photos?.length ? ' and its photos' : ''}`} onClick={() => setItems(items.filter((i) => i !== item))} className="grid size-12 shrink-0 place-items-center rounded-control text-primary transition hover:bg-soft">
                <Trash2 size={20} aria-hidden="true" />
              </button>
            </div>
            {before && (
              <div className="rounded-control bg-soft px-4 py-3">
                <p className="text-sm font-semibold">At move-in</p>
                <p className="break-words whitespace-pre-line">{before.note}</p>
              </div>
            )}
            <TextAreaField label="Condition" hint="For example, walls clean, one cracked tile near the sink." rows={2} maxLength={1000} value={item.note} name={item.note.trim() ? undefined : 'items'} onChange={(note) => change(item.key, { note })} />
            {item.id
              ? <PhotoGrid name={item.room} initial={item.photos} upload={(file) => addRoomPhoto(record.id, item.id, file)} remove={(photoId) => deleteRoomPhoto(record.id, photoId)} />
              : <p className="text-sm text-muted">You can add photos after you save.</p>}
          </section>
        )
      })}
      <AppButton variant="soft" disabled={items.length >= 40} onClick={() => setItems([...items, { key: crypto.randomUUID(), room: '', note: '' }])}>
        <Plus size={18} aria-hidden="true" />
        Add a room
      </AppButton>
      {error && (
        <p role="alert" className="flex items-start gap-1.5 font-medium text-danger">
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <AppButton variant="soft" to={`/landlord/leases/${leaseId}`}>{record ? 'Back to the lease' : 'Cancel'}</AppButton>
        <AppButton type="submit" loading={form.saving}>{record ? 'Save and finish' : 'Save record'}</AppButton>
      </div>
    </form>
  )
}

export default function RecordPage() {
  const { id, type: slug } = useParams()
  const navigate = useNavigate()
  const [type, title] = TYPES[slug] ?? []
  const { data, error, refetch } = useApi(type ? `/api/leases/${id}/inspections` : null)
  if (!type) return <NotFoundPage />
  const record = data?.find((r) => r.type === type)
  const openLease = () => navigate(`/landlord/leases/${record?.leaseId ?? id}`)
  return (
    <>
      <PageHeader title={title} text="The tenant can read this and add a comment." back={{ to: `/landlord/leases/${id}`, label: 'Back to the lease' }} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : record?.acknowledgedAt ? (
        <EmptyState title="The tenant has acknowledged this record" text="It can no longer change." actionLabel="Open the lease" onAction={openLease} />
      ) : (
        <RecordForm key={record?.id ?? 'new'} leaseId={id} type={type} record={record} moveIn={type === 'MOVE_OUT' ? data.find((r) => r.type === 'MOVE_IN') : undefined} onCreated={refetch} />
      )}
    </>
  )
}
