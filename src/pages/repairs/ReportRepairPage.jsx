import { ImagePlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { addRepairPhoto, reportRepair } from '../../api/repairs'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import LeaveGuard from '../../components/form/LeaveGuard'
import SelectField from '../../components/form/SelectField'
import TextAreaField from '../../components/form/TextAreaField'
import TextField from '../../components/form/TextField'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { preparePhoto } from '../../utils/photos'
import { required } from '../../utils/rules'

const MAX_PHOTOS = 10

/** Photos chosen before the report exists. They are sent right after it is saved. */
function PhotoPicker({ photos, onChange }) {
  const add = (files) => onChange([...photos, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(0, MAX_PHOTOS))
  return (
    <div>
      <p className="mb-1.5 text-[15px] font-semibold">Photos <span className="font-normal text-muted">(optional)</span></p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {photos.map((p, i) => (
          <li key={p.url} className="relative">
            <img src={p.url} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-control bg-soft object-cover" />
            <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(photos.filter((x) => x !== p))} className="absolute top-1 right-1 grid size-11 place-items-center rounded-control bg-brand-deep/85 text-white transition hover:bg-brand-deep">
              <X size={18} aria-hidden="true" />
            </button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-control border-2 border-dashed border-primary p-2 text-center text-sm font-semibold text-primary transition hover:bg-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--rn-focus)">
              <ImagePlus size={24} aria-hidden="true" />
              Add photos
              <input type="file" accept="image/jpeg,image/png" multiple className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; add(files) }} />
            </label>
          </li>
        )}
      </ul>
    </div>
  )
}

function ReportForm({ units, home }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [photos, setPhotos] = useState([])
  const [step, setStep] = useState('')
  const form = useForm(
    { unitId: units.length === 1 ? String(units[0].id) : '', title: '', description: '', urgent: false },
    { unitId: required('Choose the unit'), title: required('Write what is wrong') },
  )
  // Frees the previews when the page closes.
  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = form.handleSubmit(async ({ unitId, title, description, urgent }) => {
    setStep('Sending the report')
    const saved = await reportRepair({ unitId: Number(unitId), title, description, urgency: urgent ? 'URGENT' : 'MEDIUM' }).finally(() => setStep(''))
    // The report is safe now, so a photo problem must not stop it.
    let failed = 0
    for (const [i, p] of photos.entries()) {
      setStep(`Sending photo ${i + 1} of ${photos.length}`)
      try {
        await addRepairPhoto(saved.id, await preparePhoto(p.file))
      } catch {
        failed++
      }
    }
    form.allowLeave()
    toast(failed ? `Report sent, but ${failed} of ${photos.length} photos did not arrive. Add them here` : 'Report sent. You can follow it here')
    navigate(`${home}/${saved.id}`, { replace: true, state: { reported: true } })
  })

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-6 rounded-card bg-surface p-5 shadow-card sm:p-6">
      <LeaveGuard form={form} />
      <FormError>{form.formError}</FormError>
      {units.length > 1 && (
        <SelectField label="Where is it?" emptyLabel="Choose the unit" options={units.map((u) => ({ value: String(u.id), label: `${u.name}, ${u.propertyName}` }))} {...form.field('unitId')} />
      )}
      <TextField label="What is wrong?" hint="For example, kitchen tap leaking." maxLength={120} {...form.field('title')} />
      <TextAreaField label="More details" optional hint="Where exactly, and since when." rows={3} maxLength={2000} {...form.field('description')} />
      <PhotoPicker photos={photos} onChange={setPhotos} />
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control bg-soft p-4">
        <input type="checkbox" checked={form.values.urgent} onChange={(e) => form.setValue('urgent', e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-(--rn-primary)" />
        <span><span className="block font-semibold">This is urgent</span><span className="text-sm text-muted">Something is unsafe, flooding, or cannot wait.</span></span>
      </label>
      <AppButton type="submit" className="w-full" loading={form.saving}>{step || 'Send report'}</AppButton>
    </form>
  )
}

/** One short form, for tenants and for staff who report for them. */
export default function ReportRepairPage() {
  const { user } = useAuth()
  const { data, error, refetch } = useApi('/api/maintenance/options')
  const tenant = user.role === 'TENANT'
  return (
    <>
      <PageHeader title="Report a problem" back={tenant ? { to: '/tenant', label: 'Home' } : { to: '/landlord/repairs', label: 'All repairs' }} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.units.length === 0 ? (
        <EmptyState title={tenant ? 'You have no active lease' : 'Add a unit first'} text={tenant ? 'You can report a problem while your lease is active.' : 'A repair belongs to a unit, such as an annexe or a flat.'} />
      ) : (
        <ReportForm units={data.units} home={tenant ? '/tenant/repairs' : '/landlord/repairs'} />
      )}
    </>
  )
}
