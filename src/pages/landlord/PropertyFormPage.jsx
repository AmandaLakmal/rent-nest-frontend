import { useNavigate, useParams } from 'react-router'
import { createProperty, updateProperty } from '../../api/properties'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import ComboField from '../../components/form/ComboField'
import FormError from '../../components/form/FormError'
import LeaveGuard from '../../components/form/LeaveGuard'
import SelectField from '../../components/form/SelectField'
import TextField from '../../components/form/TextField'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { useTour } from '../../hooks/useTour'
import { DISTRICT_OPTIONS, townsIn } from '../../utils/districts'
import { required } from '../../utils/rules'

const rules = {
  name: required('Enter a name for the property'),
  address: required('Enter the address'),
  district: required('Choose the district'),
  area: required('Enter the area, such as Nugegoda'),
  landlordId: required('Choose the landlord'),
}

function PropertyForm({ property, landlords }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const only = landlords.length === 1 ? String(landlords[0].id) : ''
  const form = useForm(
    { name: property?.name ?? '', address: property?.address ?? '', district: property?.district ?? '', area: property?.area ?? '', landlordId: property ? String(property.landlord.id) : only },
    rules,
  )
  const back = property ? `/landlord/properties/${property.id}` : '/landlord/properties'
  const fixedLandlord = Boolean(property) && user.role !== 'COMPANY_ADMIN'
  // An old landlord who is no longer active still has to be shown.
  const options = property && !landlords.some((l) => l.id === property.landlord.id) ? [property.landlord, ...landlords] : landlords

  const submit = form.handleSubmit(async (values) => {
    const body = { ...values, landlordId: Number(values.landlordId) }
    const saved = property ? await updateProperty(property.id, body) : await createProperty(body)
    form.allowLeave()
    toast(property ? 'Property updated' : 'Property added. Now add a unit')
    navigate(`/landlord/properties/${saved.id}`, { replace: true })
  })

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5 rounded-card bg-surface p-6 shadow-card">
      <LeaveGuard form={form} />
      <FormError>{form.formError}</FormError>
      <div data-tour="property-place" className="space-y-5">
        <TextField label="Property name" hint="For your own use, such as Lake House." {...form.field('name')} />
        <TextField label="Address" hint="Private. Visitors never see it." autoComplete="off" {...form.field('address')} />
      </div>
      <div data-tour="property-area" className="space-y-5">
        <ComboField label="District" placeholder="Type or choose the district" options={DISTRICT_OPTIONS} {...form.field('district')} />
        <TextField label="Town or area" hint="Shown to visitors, such as Nugegoda. You can type any place." list="areas" {...form.field('area')} />
        <datalist id="areas">{townsIn(form.values.district).map((a) => <option key={a} value={a} />)}</datalist>
      </div>
      <div data-tour="property-landlord">
        <SelectField
          label="Landlord"
          hint={fixedLandlord ? 'Only an admin can change the landlord.' : 'The person who owns this property.'}
          emptyLabel="Choose the landlord"
          options={options.map((l) => ({ value: String(l.id), label: l.fullName }))}
          disabled={fixedLandlord}
          {...form.field('landlordId')}
        />
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        <AppButton variant="soft" to={back}>Cancel</AppButton>
        <AppButton type="submit" data-tour="save" loading={form.saving}>{property ? 'Save changes' : 'Save property'}</AppButton>
      </div>
    </form>
  )
}

export default function PropertyFormPage() {
  const { id } = useParams()
  const people = useApi('/api/properties/people')
  const property = useApi(id ? `/api/properties/${id}` : null)
  const ready = Boolean(people.data && (!id || property.data))
  const error = people.error ?? property.error
  const showTour = useTour('add-property', ready && !id)
  return (
    <>
      <PageHeader
        title={id ? 'Edit property' : 'Add a property'}
        back={id ? { to: `/landlord/properties/${id}`, label: 'Back to the property' } : { to: '/landlord/properties', label: 'All properties' }}
        onHelp={id ? undefined : showTour}
      />
      {error ? <ErrorState message={error.message} onRetry={() => { people.refetch(); property.refetch() }} /> : !ready ? <Skeleton /> : (
        <PropertyForm property={property.data} landlords={people.data.landlords} />
      )}
    </>
  )
}
