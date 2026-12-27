import { useState } from 'react'
import { useNavigate } from 'react-router'
import { previewShares, saveSharedBill } from '../../api/utilities'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import LeaveGuard from '../../components/form/LeaveGuard'
import MoneyField from '../../components/form/MoneyField'
import SelectField from '../../components/form/SelectField'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { formatMonth, today } from '../../utils/dates'
import { formatRupees } from '../../utils/money'
import { money, required } from '../../utils/rules'
import { SPLITS, UTILITIES, utilityLabel } from '../../utils/utilities'

/** This month and the eleven before it, newest first. */
function recentMonths() {
  const [year, month] = today().split('-').map(Number)
  return Array.from({ length: 12 }, (_, i) => {
    const value = new Date(Date.UTC(year, month - 1 - i, 1)).toISOString().slice(0, 10)
    return { value, label: formatMonth(value) }
  })
}

function Tenants({ form, options }) {
  const { left, percentages, splitMethod } = form.values
  const { data, error, refetch } = options
  if (error) return <ErrorState message={error.message} onRetry={refetch} />
  if (!data) return <Skeleton rows={2} />
  if (data.length === 0) return <p className="rounded-control bg-soft px-4 py-3">Nobody has a lease here in that month, so there is no one to share with.</p>
  const toggle = (id) => form.setValue('left', left.includes(id) ? left.filter((x) => x !== id) : [...left, id])
  return (
    <ul className="divide-y divide-line rounded-control border border-line px-4">
      {data.map((t) => (
        <li key={t.leaseId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
          <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={!left.includes(t.leaseId)} onChange={() => toggle(t.leaseId)} className="size-5 shrink-0 accent-(--rn-primary)" />
            <span className="min-w-0">
              <span className="block font-semibold break-words">{t.tenantName}</span>
              <span className="block text-sm text-muted">{t.unitName}, {t.occupants} {t.occupants === 1 ? 'person' : 'people'}</span>
            </span>
          </label>
          {splitMethod === 'PERCENTAGE' && !left.includes(t.leaseId) && (
            <span className="flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                aria-label={`Percentage for ${t.tenantName}`}
                value={percentages[t.leaseId] ?? ''}
                onChange={(e) => /^\d{0,3}\.?\d{0,2}$/.test(e.target.value) && form.setValue('percentages', { ...percentages, [t.leaseId]: e.target.value })}
                className="h-12 w-20 rounded-control border border-input bg-surface px-3 text-right text-ink"
              />
              <span aria-hidden="true">%</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

function ShareForm({ properties }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [months] = useState(recentMonths)
  const [checked, setChecked] = useState(null)
  // `left` holds the leases left out, so everyone is chosen at the start.
  const form = useForm(
    { propertyId: properties.length === 1 ? String(properties[0].id) : '', type: 'ELECTRICITY', period: months[0].value, amount: '', splitMethod: 'OCCUPANTS', left: [], percentages: {} },
    { propertyId: required('Choose the property'), amount: money },
  )
  const { propertyId, type, period } = form.values
  const options = useApi(propertyId ? `/api/utility-bills/options?propertyId=${propertyId}&period=${period}` : null)

  const check = form.handleSubmit(async ({ left, percentages, splitMethod, amount }) => {
    const chosen = options.data?.filter((t) => !left.includes(t.leaseId)) ?? []
    if (chosen.length === 0) throw new Error('Choose at least one tenant')
    const byPercentage = splitMethod === 'PERCENTAGE'
    if (byPercentage && chosen.some((t) => !Number(percentages[t.leaseId]))) throw new Error('Enter a percentage for everyone you chose')
    const request = {
      propertyId: Number(propertyId), type, period, amount, splitMethod,
      shares: chosen.map((t) => ({ leaseId: t.leaseId, percentage: byPercentage ? percentages[t.leaseId] : null })),
    }
    setChecked({ request, shares: await previewShares(request) })
  })
  const save = async () => {
    await saveSharedBill(checked.request)
    form.allowLeave()
    toast('Shared. Each part is on the tenant’s bill, or goes on the next one')
    navigate('/landlord/utilities')
  }

  return (
    <>
      <form onSubmit={check} noValidate className="max-w-2xl space-y-6 rounded-card bg-surface p-5 shadow-card sm:p-6">
        <LeaveGuard form={form} />
        <FormError>{form.formError}</FormError>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField label="Property" emptyLabel="Choose the property" options={properties.map((p) => ({ value: String(p.id), label: p.name }))} {...form.field('propertyId')} />
          <SelectField label="Bill for" options={UTILITIES} {...form.field('type')} />
          <SelectField label="Month" options={months} {...form.field('period')} />
          <MoneyField label="Amount of the whole bill" {...form.field('amount')} />
        </div>
        <SelectField label="How to split it" options={SPLITS} {...form.field('splitMethod')} />
        <fieldset>
          <legend className="mb-1.5 text-[15px] font-semibold">Who shares it</legend>
          {propertyId ? <Tenants form={form} options={options} /> : <p className="text-muted">Choose the property first.</p>}
        </fieldset>
        <AppButton type="submit" className="w-full sm:w-auto" loading={form.saving} disabled={Boolean(propertyId) && !options.data?.length}>Check the parts</AppButton>
      </form>
      {checked && (
        <ConfirmDialog title="Add these parts to the bills?" action="Share the bill" onClose={() => setChecked(null)} onConfirm={save}>
          <span className="mb-3 block text-muted">{utilityLabel(type)}, {formatMonth(period)}. {formatRupees(checked.request.amount)} in total.</span>
          {checked.shares.map((s) => (
            <span key={s.leaseId} className="flex justify-between gap-4 border-t border-line py-2.5">
              <span className="min-w-0 break-words">{s.tenantName}, {s.unitName}</span>
              <strong className="shrink-0">{formatRupees(s.amount)}</strong>
            </span>
          ))}
        </ConfirmDialog>
      )}
    </>
  )
}

export default function ShareBillPage() {
  const { data, error, refetch } = useApi('/api/properties?size=100')
  return (
    <>
      <PageHeader title="Share a bill" text="Enter the bill once. RentNest works out each tenant's part." back={{ to: '/landlord/utilities', label: 'Shared bills' }} />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.items.length === 0 ? (
        <EmptyState title="Add a property first" text="A shared bill belongs to one property and its tenants." />
      ) : <ShareForm properties={data.items} />}
    </>
  )
}
