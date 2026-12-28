import { useState } from 'react'
import { changeCompanyAccess, companiesPath } from '../../api/owner'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import Pagination from '../../components/navigation/Pagination'
import StatusBadge from '../../components/ui/StatusBadge'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { useToast } from '../../hooks/useToast'
import { formatDate } from '../../utils/dates'

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

function CompanyRow({ company, onChange }) {
  const off = Boolean(company.switchedOffAt)
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold break-words">{company.name}</p>
        <p className="break-all text-muted">{company.subdomain}</p>
        <p className="text-sm text-muted">Joined {formatDate(company.joinedAt)}</p>
      </div>
      <p className="basis-44">
        {count(company.users, 'user', 'users')}, {count(company.units, 'unit', 'units')}
        <span className="block text-sm text-muted">{off ? 'Homes are hidden' : `${company.available} available`}</span>
      </p>
      <div className="w-32">
        <StatusBadge look={off ? 'off' : 'good'}>{off ? 'Off' : 'On'}</StatusBadge>
        {off && <p className="mt-1 text-sm text-muted">Since {formatDate(company.switchedOffAt)}</p>}
      </div>
      <button type="button" onClick={onChange} aria-label={`Switch ${off ? 'on' : 'off'} ${company.name}`} className="-mx-3 min-h-11 w-28 rounded-control px-3 text-left font-semibold text-primary transition hover:bg-soft">
        {off ? 'Switch on' : 'Switch off'}
      </button>
    </li>
  )
}

/** For the person who runs RentNest. The backend sends names and counts only. */
export default function CompaniesPage() {
  const toast = useToast()
  const page = usePageParam()
  const summary = useApi('/api/owner/summary', { keepPrevious: true })
  const companies = useApi(companiesPath(page), { keepPrevious: true })
  const [chosen, setChosen] = useState(null)
  const turnOn = Boolean(chosen?.switchedOffAt)
  const refetch = () => { summary.refetch(); companies.refetch() }
  const error = summary.error ?? companies.error
  const { data } = companies

  return (
    <>
      <PageHeader title="Companies" text="Everyone who uses RentNest. What is inside a company stays private." />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data || !summary.data ? <Skeleton /> : (
        <>
          <dl className="mb-7 grid grid-cols-2 gap-4 rounded-card bg-soft p-5 lg:grid-cols-4">
            {[
              ['Companies', summary.data.companies],
              ['Switched off', summary.data.switchedOff],
              ['Units', summary.data.units],
              ['Homes shown to visitors', summary.data.publicHomes],
            ].map(([name, value]) => (
              <div key={name} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="font-heading text-3xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {data.totalItems === 0 ? <EmptyState title="No companies yet" text="A company appears here after it signs up." /> : (
            <>
              <ul className="divide-y divide-line rounded-card bg-surface shadow-card">
                {data.items.map((c) => <CompanyRow key={c.id} company={c} onChange={() => setChosen(c)} />)}
              </ul>
              <Pagination data={data} />
            </>
          )}
        </>
      )}
      {chosen && (
        <ConfirmDialog
          title={`Switch ${turnOn ? 'on' : 'off'} ${chosen.name}?`}
          action={turnOn ? 'Switch on' : 'Switch off'}
          onClose={() => setChosen(null)}
          onConfirm={async () => {
            await changeCompanyAccess(chosen.id, turnOn)
            setChosen(null)
            toast(`${chosen.name} is switched ${turnOn ? 'on' : 'off'}`)
            refetch()
          }}
        >
          {turnOn
            ? 'Its users can log in again and its available homes are shown to visitors. Missing bills are made on the next day, and are due that day.'
            : 'All its users, including tenants, are logged out now and cannot log in. Its homes are hidden, and no bills or emails are made. Nothing is deleted, and you can switch it on again.'}
        </ConfirmDialog>
      )}
    </>
  )
}
