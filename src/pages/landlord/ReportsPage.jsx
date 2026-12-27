import { useSearchParams } from 'react-router'
import IncomeChart from '../../components/charts/IncomeChart'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import SelectField from '../../components/form/SelectField'
import TextField from '../../components/form/TextField'
import Card from '../../components/layout/Card'
import PageHeader from '../../components/layout/PageHeader'
import FilterTabs from '../../components/navigation/FilterTabs'
import TextLink from '../../components/ui/TextLink'
import { useApi } from '../../hooks/useApi'
import { formatDate, lastMonths, previousMonth, today } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const PERIODS = [['1', 'This month'], ['last', 'Last month'], ['6', '6 months'], ['12', '12 months'], ['own', 'Other dates']]

function datesOf(period, params) {
  if (period === 'last') return previousMonth()
  if (period !== 'own') return lastMonths(Number(period))
  const start = lastMonths(6)
  return { from: params.get('from') ?? start.from, to: params.get('to') ?? start.to }
}

const emptyText = (empty, units) => (units === 0 ? 'No units' : `${empty} of ${units}`)

function Results({ report }) {
  const { income, repairCosts, unpaid, late, units, emptyUnits, months, properties } = report
  const facts = [
    ['Repair costs', formatRupees(repairCosts), 'Work marked as fixed in these days'],
    ['Unpaid rent today', formatRupees(unpaid), Number(late) > 0 ? `${formatRupees(late)} of this is late` : 'Nothing is late'],
    ['Empty units today', emptyText(emptyUnits, units), 'Units that nobody rents'],
  ]
  const unfinished = months.at(-1).month.slice(0, 7) === today().slice(0, 7)
  return (
    <>
      <Card title="Income">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <p className="font-heading text-3xl font-semibold sm:text-5xl">{formatRupees(income)}</p>
            <p className="mt-1.5 text-muted">{formatDate(report.from)} to {formatDate(report.to)}</p>
          </div>
          <dl className="grid w-full gap-x-10 gap-y-4 sm:grid-cols-3 lg:w-auto">
            {facts.map(([name, value, help]) => (
              <div key={name}>
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="text-xl font-semibold">{value}</dd>
                <dd className="text-sm text-muted">{help}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Card>
      {months.length > 1 && (
        <Card title="Income by month">
          <p className="-mt-3 mb-5 text-muted">Confirmed payments in rupees, by the day they were paid.{unfinished && ' This month is not finished.'}</p>
          {Number(income) > 0 ? <IncomeChart months={months} /> : <p>No payments in these months.</p>}
        </Card>
      )}
      <Card title="By property">
        <ul className="divide-y divide-line">
          {properties.map((p) => (
            <li key={p.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 lg:grid-cols-[1.4fr_3fr] lg:items-center">
              <div className="min-w-0 break-words"><TextLink to={`/landlord/properties/${p.id}`}>{p.name}</TextLink></div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                {[['Income', formatRupees(p.income)], ['Repair costs', formatRupees(p.repairCosts)], ['Unpaid today', formatRupees(p.unpaid)], ['Empty today', emptyText(p.emptyUnits, p.units)]].map(([name, value]) => (
                  <div key={name}><dt className="text-sm text-muted">{name}</dt><dd className="font-semibold">{value}</dd></div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}

export default function ReportsPage() {
  const [params, setParams] = useSearchParams()
  const chosen = params.get('period')
  const period = PERIODS.some(([value]) => value === chosen) ? chosen : '6'
  const property = params.get('property') ?? ''
  const { from, to } = datesOf(period, params)
  const names = useApi('/api/properties?size=100')
  const ready = Boolean(from && to)
  const query = new URLSearchParams({ from, to, ...(property && { propertyId: property }) })
  const { data, error, loading, refetch } = useApi(ready ? `/api/reports/income?${query}` : null, { keepPrevious: true })
  const change = (values) => setParams((old) => {
    const next = new URLSearchParams(old)
    for (const [name, value] of Object.entries(values)) next.set(name, value)
    if (values.property === '') next.delete('property')
    return next
  }, { replace: true, preventScrollReset: true })
  const wrong = period === 'own' ? { from: error?.fields?.from ?? (from ? undefined : 'Choose the first day'), to: error?.fields?.to ?? (to ? undefined : 'Choose the last day') } : {}
  const properties = names.data?.items ?? []
  return (
    <>
      <PageHeader title="Reports" text="Income, repair costs, unpaid rent and empty units." />
      <FilterTabs label="Period" options={PERIODS} value={period} onChange={(value) => change({ period: value })} />
      {(period === 'own' || properties.length > 1) && (
        <div className="mb-6 grid gap-5 sm:grid-cols-3">
          {period === 'own' && <TextField label="First day" type="date" value={from} max={to || undefined} error={wrong.from} onChange={(value) => change({ from: value })} />}
          {period === 'own' && <TextField label="Last day" type="date" value={to} error={wrong.to} onChange={(value) => change({ to: value })} />}
          {properties.length > 1 && <SelectField label="Property" emptyLabel="All properties" options={properties.map((p) => ({ value: p.id, label: p.name }))} value={property} onChange={(value) => change({ property: value })} />}
        </div>
      )}
      {wrong.from || wrong.to ? null : error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : data.properties.length === 0 ? (
        <EmptyState title="Nothing to report yet" text="Add a property first. Its rent and repairs appear here." />
      ) : (
        <div aria-busy={loading} className={`transition-opacity duration-200 ${loading ? 'opacity-60' : ''}`}><Results report={data} /></div>
      )}
    </>
  )
}
