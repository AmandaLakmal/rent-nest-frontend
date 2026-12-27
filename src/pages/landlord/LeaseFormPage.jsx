import { useNavigate, useParams, useSearchParams } from 'react-router'
import { createLease, updateLease } from '../../api/leases'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import LeaveGuard from '../../components/form/LeaveGuard'
import MoneyField from '../../components/form/MoneyField'
import SelectField from '../../components/form/SelectField'
import TextField from '../../components/form/TextField'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { useTour } from '../../hooks/useTour'
import { formatDate, oneYearFrom, ordinal } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import { money, required, wholeNumber } from '../../utils/rules'
import ClausesField from './ClausesField'

const DUE_DAYS = Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: `${ordinal(i + 1)} of each month` }))
const amountOrZero = (v) => (v === '' || v === '.' ? 'Enter an amount, or 0' : undefined)

const rules = {
  unitId: required('Choose the unit'),
  tenantId: required('Choose the tenant'),
  occupants: (v) => (v === '0' ? 'Enter 1 or more' : wholeNumber('Enter a number from 1 to 100', 100)(v)),
  startDate: required('Choose the first day'),
  endDate: (v, all) => (!v ? 'Choose the last day' : v <= all.startDate ? 'The last day must be after the first day' : undefined),
  rent: money,
  deposit: amountOrZero,
  lateFee: amountOrZero,
  lateGraceDays: wholeNumber('Enter a number from 0 to 30', 30),
  clauses: (list) => {
    const empty = list.findIndex((c) => !c.trim())
    return empty === -1 ? undefined : `Write clause ${empty + 1}, or remove it`
  },
}

function initialValues(lease, unit) {
  const text = (value, start) => String(lease?.[value] ?? start)
  return {
    unitId: lease ? String(lease.unitId) : unit ? String(unit.id) : '',
    tenantId: lease ? String(lease.tenant.id) : '',
    occupants: text('occupants', 1),
    startDate: text('startDate', ''),
    endDate: text('endDate', ''),
    rent: text('rent', unit?.monthlyRent ?? ''),
    deposit: text('deposit', ''),
    dueDay: text('dueDay', 1),
    lateFee: text('lateFee', 0),
    lateGraceDays: text('lateGraceDays', 0),
    clauses: lease?.clauses ?? [],
  }
}

/** Repeats what was typed, so mistakes are seen before saving. */
function Summary({ values, unit, tenant }) {
  const rows = [
    ['Tenant', tenant?.fullName],
    ['Unit', unit && `${unit.name}, ${unit.propertyName}`],
    ['Dates', values.startDate && values.endDate && `${formatDate(values.startDate)} to ${formatDate(values.endDate)}`],
    ['Rent', Number(values.rent) > 0 && `${formatRupees(values.rent)}, due on the ${ordinal(Number(values.dueDay))}`],
    ['Deposit', values.deposit !== '' && formatRupees(values.deposit)],
    ['Clauses', values.clauses.length || 'None'],
  ]
  return (
    <aside aria-label="Summary" className="rounded-card bg-soft p-5 lg:sticky lg:top-8">
      <h2 className="mb-4 text-xl">Summary</h2>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt className="text-sm text-muted">{name}</dt>
            <dd className="font-medium break-words">{value || '–'}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

function LeaseForm({ lease, options, startUnitId }) {
  const navigate = useNavigate()
  const toast = useToast()
  // A saved draft can hold a unit or tenant that is no longer offered.
  const units = lease && !options.units.some((u) => u.id === lease.unitId)
    ? [{ id: lease.unitId, name: lease.unitName, propertyName: lease.propertyName }, ...options.units] : options.units
  const tenants = lease && !options.tenants.some((t) => t.id === lease.tenant.id) ? [lease.tenant, ...options.tenants] : options.tenants
  const byId = (list, id) => list.find((x) => String(x.id) === id)
  const form = useForm(initialValues(lease, byId(units, startUnitId)), rules)
  const { values, setValue } = form
  const unit = byId(units, values.unitId)
  const renewal = Boolean(lease?.renewedFromId)

  const chooseUnit = (id) => {
    setValue('unitId', id)
    // Fills in the rent of the unit, but keeps a rent that somebody typed.
    const rent = byId(units, id)?.monthlyRent
    if (rent && (values.rent === '' || values.rent === String(unit?.monthlyRent))) setValue('rent', String(rent))
  }
  const chooseStart = (day) => {
    setValue('startDate', day)
    if (day && (!values.endDate || (values.startDate && values.endDate === oneYearFrom(values.startDate)))) setValue('endDate', oneYearFrom(day))
  }
  const submit = form.handleSubmit(async (v) => {
    const numbers = Object.fromEntries(['unitId', 'tenantId', 'occupants', 'dueDay', 'lateGraceDays'].map((n) => [n, Number(v[n])]))
    const body = { ...v, ...numbers }
    const saved = lease ? await updateLease(lease.id, body) : await createLease(body)
    form.allowLeave()
    toast(lease ? 'Draft updated' : 'Draft saved. Check it, then activate it')
    navigate(`/landlord/leases/${saved.id}`, { replace: true })
  })

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_260px]">
      <form onSubmit={submit} noValidate className="min-w-0 space-y-9 rounded-card bg-surface p-5 shadow-card sm:p-6">
        <LeaveGuard form={form} />
        <FormError>{form.formError}</FormError>
        <section data-tour="lease-who" className="space-y-5">
          <h2 className="text-xl">Tenant and unit</h2>
          {renewal && <p className="rounded-control bg-soft px-4 py-3">This is a renewal, so the unit and the tenant stay the same.</p>}
          <SelectField label="Unit" emptyLabel="Choose the unit" disabled={renewal} options={units.map((u) => ({ value: String(u.id), label: `${u.name}, ${u.propertyName}${u.status === 'OCCUPIED' ? ' (occupied now)' : ''}` }))} {...form.field('unitId')} onChange={chooseUnit} />
          <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
            <SelectField label="Tenant" emptyLabel="Choose the tenant" disabled={renewal} options={tenants.map((t) => ({ value: String(t.id), label: t.fullName }))} {...form.field('tenantId')} />
            <TextField label="People living there" inputMode="numeric" {...form.field('occupants')} />
          </div>
        </section>
        <section data-tour="lease-dates">
          <h2 className="mb-5 text-xl">Dates</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="First day" type="date" {...form.field('startDate')} onChange={chooseStart} />
            <TextField label="Last day" type="date" hint="Filled in for one year. You can change it." min={values.startDate || undefined} {...form.field('endDate')} />
          </div>
        </section>
        <section data-tour="lease-money" className="space-y-5">
          <h2 className="text-xl">Money</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <MoneyField label="Monthly rent" {...form.field('rent')} />
            <SelectField label="Rent is due on" options={DUE_DAYS} {...form.field('dueDay')} />
            <MoneyField label="Deposit" hint={renewal ? 'What is still held from the old lease.' : 'Enter 0 if there is none.'} {...form.field('deposit')} />
            <div className="hidden sm:block" />
            <MoneyField label="Late fee" hint="Enter 0 for no late fee." {...form.field('lateFee')} />
            <TextField label="Extra days before the fee" hint="0 means the day after the due day." inputMode="numeric" {...form.field('lateGraceDays')} />
          </div>
        </section>
        <section data-tour="lease-clauses">
          <h2 className="mb-5 text-xl">Clauses</h2>
          <ClausesField {...form.field('clauses')} />
        </section>
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" to={lease ? `/landlord/leases/${lease.id}` : '/landlord/leases'}>Cancel</AppButton>
          <AppButton type="submit" data-tour="save" loading={form.saving}>Save draft</AppButton>
        </div>
      </form>
      <Summary values={values} unit={unit} tenant={byId(tenants, values.tenantId)} />
    </div>
  )
}

export default function LeaseFormPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const options = useApi('/api/leases/options')
  const lease = useApi(id ? `/api/leases/${id}` : null)
  const error = options.error ?? lease.error
  const loaded = Boolean(options.data && (!id || lease.data))
  const missing = loaded && !id && (options.data.units.length === 0 ? 'unit' : options.data.tenants.length === 0 ? 'tenant' : null)
  const showTour = useTour('create-lease', loaded && !id && !missing)
  const admin = user.role === 'COMPANY_ADMIN'
  return (
    <>
      <PageHeader
        title={id ? 'Edit the draft' : 'Create a lease'}
        back={id ? { to: `/landlord/leases/${id}`, label: 'Back to the lease' } : { to: '/landlord/leases', label: 'All leases' }}
        onHelp={id || missing ? undefined : showTour}
      />
      {error ? <ErrorState message={error.message} onRetry={() => { options.refetch(); lease.refetch() }} /> : !loaded ? <Skeleton /> : missing === 'unit' ? (
        <EmptyState title="Add a unit first" text="A lease needs a unit, such as an annexe or a flat." actionLabel="Go to properties" onAction={() => navigate('/landlord/properties')} />
      ) : missing === 'tenant' ? (
        <EmptyState title="Invite the tenant first" text={admin ? 'Add the tenant on the Users page, then come back here.' : 'Ask your admin to invite the tenant, then come back here.'} actionLabel={admin ? 'Go to users' : undefined} onAction={() => navigate('/landlord/users')} />
      ) : lease.data && lease.data.status !== 'DRAFT' ? (
        <EmptyState title="This lease can no longer be edited" text="Only a draft can be changed." actionLabel="Open the lease" onAction={() => navigate(`/landlord/leases/${id}`)} />
      ) : (
        <LeaseForm key={id ?? 'new'} lease={lease.data} options={options.data} startUnitId={params.get('unit')} />
      )}
    </>
  )
}
