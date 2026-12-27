import { ImagePlus, LoaderCircle, Phone } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { addRepairPhoto, updateRepair } from '../../api/repairs'
import RepairProgress from '../../components/domain/RepairProgress'
import RepairStatusBadge from '../../components/domain/RepairStatusBadge'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import MoneyField from '../../components/form/MoneyField'
import SelectField from '../../components/form/SelectField'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { useTour } from '../../hooks/useTour'
import { formatDateTime } from '../../utils/dates'
import { preparePhoto } from '../../utils/photos'
import { CATEGORIES, URGENCIES, categoryLabel, closedWithoutWork, urgencyLabel } from '../../utils/repairs'
import RepairActions from './RepairActions'
import RepairHelper from './RepairHelper'

const BACK = { TENANT: { to: '/tenant', label: 'Home' }, WORKER: { to: '/worker', label: 'Your jobs' } }
const events = {
  REPORTED: () => 'Reported',
  ASSIGNED: (h) => (h.from === 'FIXED' ? 'Opened again' : `Assigned to ${h.note}`),
  IN_PROGRESS: () => 'Work started',
  FIXED: () => 'Marked as fixed',
  CLOSED: (h) => (h.from === 'FIXED' ? 'Closed' : 'Closed without a repair'),
}

function AddPhotos({ id, onAdded }) {
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const add = async (files) => {
    setAdding(true)
    setError('')
    try {
      for (const file of files) await addRepairPhoto(id, await preparePhoto(file))
    } catch (e) {
      setError(Object.values(e.fields ?? {})[0] ?? e.message)
    }
    setAdding(false)
    onAdded()
  }
  return (
    <div data-tour="job-photos" className="mt-4 space-y-3">
      <FormError>{error}</FormError>
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control bg-soft px-5 font-semibold text-primary transition hover:bg-primary hover:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--rn-focus)">
        {adding ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={18} aria-hidden="true" />}
        <span role="status">{adding ? 'Adding…' : 'Add photos'}</span>
        <input type="file" accept="image/jpeg,image/png" multiple disabled={adding} className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) add(files) }} />
      </label>
    </div>
  )
}

function Photos({ title, photos }) {
  if (photos.length === 0) return null
  return (
    <div className="mb-5 last:mb-0">
      <h3 className="mb-2 font-sans text-[15px]">{title}</h3>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {photos.map((p, i) => (
          <li key={p.id}>
            <a href={p.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-control">
              <img src={p.url} alt={`${title}, photo ${i + 1}`} loading="lazy" className="aspect-square w-full bg-soft object-cover" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Staff change everything here. Workers change only the cost. */
function JobDetails({ repair, worker, onSaved }) {
  const start = { category: repair.category, urgency: repair.urgency, cost: repair.cost == null ? '' : String(repair.cost) }
  const form = useForm(start, { cost: (value) => (start.cost && !value ? 'Enter 0 if there was no cost' : undefined) })
  const submit = form.handleSubmit(async ({ category, urgency, cost }) => {
    const money = cost === '' || cost === '.' ? null : cost
    await updateRepair(repair.id, worker ? { cost: money } : { category, urgency, cost: money })
    onSaved('Details saved')
  })
  return (
    <Card title={worker ? 'Cost' : 'Details for staff'}>
      <form data-tour="job-cost" onSubmit={submit} noValidate className="space-y-5">
        <FormError>{form.formError}</FormError>
        <div className="grid gap-5 sm:grid-cols-3">
          {!worker && <SelectField label="Kind of work" options={CATEGORIES} {...form.field('category')} />}
          {!worker && <SelectField label="Urgency" options={URGENCIES} {...form.field('urgency')} />}
          <MoneyField label="Total cost" optional hint="The tenant does not see it." {...form.field('cost')} />
        </div>
        <AppButton type="submit" variant="soft" loading={form.saving}>Save</AppButton>
      </form>
    </Card>
  )
}

/** One repair, for everyone who is part of it. */
export default function RepairPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const { data: repair, error, refetch } = useApi(`/api/maintenance/${id}`)
  const { role } = user
  const tenant = role === 'TENANT'
  const worker = role === 'WORKER'
  const back = BACK[role] ?? { to: '/landlord/repairs', label: 'All repairs' }
  const showTour = useTour('worker-job', Boolean(worker && repair && repair.status !== 'CLOSED'))
  if (!repair) {
    return (
      <>
        <PageHeader title="Repair" back={back} />
        {error ? <ErrorState message={error.message} onRetry={refetch} /> : <Skeleton />}
      </>
    )
  }
  const { status, photos, history } = repair
  const open = status !== 'CLOSED'
  const dismissed = closedWithoutWork(repair)
  const changed = (message) => {
    toast(message)
    refetch()
  }
  const headline = {
    REPORTED: tenant ? 'Your report has arrived. A worker will be chosen soon.' : 'No worker has this job yet.',
    ASSIGNED: worker ? 'You have this job.' : `${repair.worker?.fullName} has this repair.`,
    IN_PROGRESS: worker ? 'You are working on this.' : `${repair.worker?.fullName} is working on it.`,
    FIXED: tenant ? 'Please check the work. If something is still wrong, tell us.' : 'Marked as fixed.',
    CLOSED: dismissed ? 'Closed without a repair.' : 'This repair is finished.',
  }[status]
  const problem = photos.filter((p) => p.stage === 'PROBLEM')
  const work = photos.filter((p) => p.stage === 'WORK')
  return (
    <>
      <PageHeader title={repair.title} text={`${repair.unitName}, ${repair.propertyName}`} back={back} onHelp={worker && open ? showTour : undefined} />
      <Card title={headline} action={<RepairStatusBadge status={status} />}>
        {dismissed ? <p className="rounded-control bg-soft px-4 py-3 break-words">Reason: {history.at(-1).note}</p> : <RepairProgress repair={repair} />}
        <RepairActions key={status} repair={repair} role={role} onChanged={changed} />
      </Card>

      <RepairHelper repair={repair} role={role} onLoaded={refetch} onChanged={changed} />

      <Card title="The problem">
        {repair.description && <p className="mb-5 break-words whitespace-pre-line">{repair.description}</p>}
        <dl className="mb-5 grid gap-4 sm:grid-cols-2">
          {!tenant && <div><dt className="text-sm text-muted">Address</dt><dd className="font-semibold break-words">{repair.address}</dd></div>}
          {!tenant && (
            <div>
              <dt className="text-sm text-muted">Reported by</dt>
              <dd className="font-semibold break-words">
                {repair.reporterName}
                {repair.reporterPhone && (
                  <a href={`tel:${repair.reporterPhone.replaceAll(' ', '')}`} className="flex min-h-11 w-fit items-center gap-2 text-primary underline underline-offset-4">
                    <Phone size={18} aria-hidden="true" />{repair.reporterPhone}
                  </a>
                )}
              </dd>
            </div>
          )}
          {!worker && <div><dt className="text-sm text-muted">Urgency</dt><dd className="font-semibold">{urgencyLabel(repair.urgency)}</dd></div>}
          {worker && <div><dt className="text-sm text-muted">Kind of work</dt><dd className="font-semibold">{categoryLabel(repair.category)}</dd></div>}
        </dl>
        <Photos title="Photos of the problem" photos={problem} />
        <Photos title="Photos of the work" photos={work} />
        {photos.length === 0 && <p className="text-muted">No photos yet.</p>}
        {open && <AddPhotos id={id} onAdded={refetch} />}
      </Card>

      {!tenant && (!worker || open) && <JobDetails key={`${repair.cost}${repair.category}${repair.urgency}`} repair={repair} worker={worker} onSaved={changed} />}

      <Card title="History">
        <ol className="space-y-4">
          {history.toReversed().map((h, i) => (
            <li key={history.length - i} className="border-l-2 border-line pl-4">
              <p className="font-semibold break-words">{events[h.to](h)}</p>
              {h.note && (h.to !== 'ASSIGNED' || h.from === 'FIXED') && <p className="break-words">{h.note}</p>}
              <p className="text-sm text-muted">{h.by}, {formatDateTime(h.at)}</p>
            </li>
          ))}
        </ol>
      </Card>
    </>
  )
}
