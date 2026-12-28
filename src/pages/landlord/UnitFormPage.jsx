import { Archive } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { archiveUnit, createUnit, updateUnit } from '../../api/properties'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import CheckGroup from '../../components/form/CheckGroup'
import LeaveGuard from '../../components/form/LeaveGuard'
import MoneyField from '../../components/form/MoneyField'
import SelectField from '../../components/form/SelectField'
import TextAreaField from '../../components/form/TextAreaField'
import TextField from '../../components/form/TextField'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { useTour } from '../../hooks/useTour'
import { money, optional, required, wholeNumber } from '../../utils/rules'
import { FEATURE_OPTIONS, TYPE_OPTIONS } from '../../utils/units'
import UnitPhotos from './UnitPhotos'

const rules = {
  name: required('Enter a name, such as Annexe A'),
  type: required('Choose the type'),
  bedrooms: wholeNumber('Enter a number from 0 to 50', 50),
  bathrooms: wholeNumber('Enter a number from 0 to 50', 50),
  floorArea: optional(wholeNumber('Enter the size in square feet', 1000000)),
  monthlyRent: money,
}
const text = (value) => (value === null || value === undefined ? '' : String(value))

function UnitForm({ unit, propertyId }) {
  const navigate = useNavigate()
  const toast = useToast()
  const form = useForm(
    {
      name: text(unit?.name),
      type: text(unit?.type),
      bedrooms: unit ? text(unit.bedrooms) : '1',
      bathrooms: unit ? text(unit.bathrooms) : '1',
      floorArea: text(unit?.floorArea),
      features: (unit?.features ?? []).join(','),
      monthlyRent: text(unit?.monthlyRent),
      status: unit?.status ?? 'AVAILABLE',
      listingTitle: text(unit?.listingTitle),
      description: text(unit?.description),
    },
    rules,
  )
  const occupied = unit?.status === 'OCCUPIED'
  const statuses = occupied
    ? [{ value: 'OCCUPIED', label: 'Occupied' }]
    : [{ value: 'AVAILABLE', label: 'Available: show it to visitors' }, { value: 'UNLISTED', label: 'Not listed: keep it private' }]

  const submit = form.handleSubmit(async (v) => {
    const body = { ...v, bedrooms: Number(v.bedrooms), bathrooms: Number(v.bathrooms), floorArea: v.floorArea ? Number(v.floorArea) : null, features: v.features ? v.features.split(',') : [], monthlyRent: v.monthlyRent }
    if (unit) {
      await updateUnit(unit.id, body)
      form.allowLeave()
      toast(`${v.name} is updated`)
      navigate(`/landlord/properties/${propertyId}`)
    } else {
      const saved = await createUnit(propertyId, body)
      form.allowLeave()
      toast('Unit saved. Now add some photos')
      navigate(`/landlord/properties/units/${saved.id}#photos`, { replace: true })
    }
  })

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-8 rounded-card bg-surface p-6 shadow-card">
      <LeaveGuard form={form} />
      <FormError>{form.formError}</FormError>
      <section data-tour="unit-basics" className="space-y-5">
        <h2 className="text-xl">The unit</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Unit name" hint="For your own use, such as Annexe A." {...form.field('name')} />
          <SelectField label="Type" emptyLabel="Choose the type" options={TYPE_OPTIONS} {...form.field('type')} />
        </div>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <TextField label="Bedrooms" inputMode="numeric" {...form.field('bedrooms')} />
          <TextField label="Bathrooms" hint="0 if shared" inputMode="numeric" {...form.field('bathrooms')} />
          <TextField label="Size, sq ft" optional inputMode="numeric" {...form.field('floorArea')} />
        </div>
        <CheckGroup label="What it has" options={FEATURE_OPTIONS} value={form.values.features.split(',')} onChange={(v) => form.setValue('features', v.join(','))} />
      </section>
      <section data-tour="unit-rent">
        <h2 className="mb-5 text-xl">Rent</h2>
        <div className="sm:w-1/2"><MoneyField label="Monthly rent" {...form.field('monthlyRent')} /></div>
      </section>
      <section data-tour="unit-listing" className="space-y-5">
        <h2 className="text-xl">Public listing</h2>
        <SelectField label="Show to visitors?" hint={occupied ? 'The unit becomes free when its lease ends.' : undefined} options={statuses} disabled={occupied} {...form.field('status')} />
        <TextField label="Title" optional maxLength={120} hint="What visitors see first, such as Annexe with its own entrance." {...form.field('listingTitle')} />
        <TextAreaField label="Description" optional maxLength={2000} hint="Everyone can read this. Do not write the address or a tenant's name." {...form.field('description')} />
      </section>
      <div className="flex flex-wrap justify-end gap-3">
        <AppButton variant="soft" to={`/landlord/properties/${propertyId}`}>Cancel</AppButton>
        <AppButton type="submit" data-tour="save" loading={form.saving}>{unit ? 'Save changes' : 'Save unit'}</AppButton>
      </div>
    </form>
  )
}

/** Adds a unit to a property (`propertyId`), or edits one (`unitId`). */
export default function UnitFormPage() {
  const { propertyId, unitId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [archiving, setArchiving] = useState(false)
  const { data: unit, error, refetch } = useApi(unitId ? `/api/units/${unitId}` : null)
  const showTour = useTour('add-unit', !unitId)
  const parent = propertyId ?? unit?.propertyId
  return (
    <>
      <PageHeader
        title={unitId ? unit?.name ?? 'Unit' : 'Add a unit'}
        back={parent ? { to: `/landlord/properties/${parent}`, label: 'Back to the property' } : { to: '/landlord/properties', label: 'All properties' }}
        onHelp={unitId ? undefined : showTour}
        action={unit && unit.status !== 'OCCUPIED' && <AppButton variant="soft" to={`/landlord/leases/new?unit=${unit.id}`}>Create a lease</AppButton>}
      />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : unitId && !unit ? <Skeleton /> : (
        <>
          <UnitForm key={unitId ?? 'new'} unit={unit} propertyId={parent} />
          {unit && (
            <>
              <UnitPhotos key={unit.id} unit={unit} />
              <button type="button" onClick={() => setArchiving(true)} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-primary transition hover:bg-soft">
                <Archive size={18} aria-hidden="true" />
                Archive this unit
              </button>
            </>
          )}
        </>
      )}
      {archiving && (
        <ConfirmDialog
          title={`Archive ${unit.name}?`}
          action="Archive unit"
          onClose={() => setArchiving(false)}
          onConfirm={async () => {
            await archiveUnit(unit.id)
            toast(`${unit.name} is archived`)
            navigate(`/landlord/properties/${unit.propertyId}`, { replace: true })
          }}
        >
          It disappears from your lists and from the public page. Its records are kept.
        </ConfirmDialog>
      )}
    </>
  )
}
