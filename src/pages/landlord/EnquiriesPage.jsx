import { Mail, Phone } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { setEnquiryStatus } from '../../api/enquiries'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import PageHeader from '../../components/layout/PageHeader'
import Pagination from '../../components/navigation/Pagination'
import AppButton from '../../components/ui/AppButton'
import StatusBadge from '../../components/ui/StatusBadge'
import { useApi } from '../../hooks/useApi'
import { usePageParam } from '../../hooks/usePageParam'
import { useToast } from '../../hooks/useToast'
import { formatDateTime } from '../../utils/dates'

const FILTERS = [['NEW', 'New'], ['CONTACTED', 'Contacted'], ['CLOSED', 'Closed'], ['ALL', 'All']]
const looks = { NEW: ['waiting', 'New'], CONTACTED: ['good', 'Contacted'], CLOSED: ['off', 'Closed'] }
const next = {
  NEW: [['CONTACTED', 'Mark as contacted'], ['CLOSED', 'Close']],
  CONTACTED: [['CLOSED', 'Close']],
  CLOSED: [['NEW', 'Open again']],
}

function EnquiryCard({ enquiry, onSaved }) {
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  const [look, label] = looks[enquiry.status]
  const change = async (status) => {
    setSaving(status)
    setError('')
    try {
      await setEnquiryStatus(enquiry.id, status)
      onSaved(`Enquiry from ${enquiry.name}: ${looks[status][1].toLowerCase()}`)
    } catch (e) {
      setError(e.message)
      setSaving('')
    }
  }
  const contact = 'inline-flex min-h-11 items-center gap-2 font-semibold break-all text-primary underline underline-offset-4'
  return (
    <li className="rounded-card bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-sans text-lg break-words">{enquiry.name}</h2>
          <p className="text-muted">{enquiry.unitName}, {enquiry.propertyName}</p>
        </div>
        <StatusBadge look={look}>{label}</StatusBadge>
      </div>
      <p className="mt-3 break-words whitespace-pre-line">{enquiry.message}</p>
      <div className="mt-2 flex flex-wrap gap-x-6">
        {enquiry.phone && <a href={`tel:${enquiry.phone.replaceAll(' ', '')}`} className={contact}><Phone size={18} aria-hidden="true" />{enquiry.phone}</a>}
        {enquiry.email && <a href={`mailto:${enquiry.email}`} className={contact}><Mail size={18} aria-hidden="true" />{enquiry.email}</a>}
      </div>
      <FormError>{error}</FormError>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{formatDateTime(enquiry.createdAt)}</p>
        <div className="flex flex-wrap gap-2">
          {next[enquiry.status].map(([status, text]) => (
            <AppButton key={status} variant="soft" loading={saving === status} disabled={Boolean(saving)} onClick={() => change(status)}>{text}</AppButton>
          ))}
        </div>
      </div>
    </li>
  )
}

export default function EnquiriesPage() {
  const [params, setParams] = useSearchParams()
  const toast = useToast()
  const page = usePageParam()
  const wanted = params.get('status')
  const status = FILTERS.some(([value]) => value === wanted) ? wanted : 'NEW'
  const { data, error, refetch } = useApi(`/api/enquiries?page=${page}${status === 'ALL' ? '' : `&status=${status}`}`)
  return (
    <>
      <PageHeader title="Enquiries" text="Messages from people who want to rent." />
      <div role="group" aria-label="Status" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value} onClick={() => setParams({ status: value })} className="h-11 rounded-full border border-primary px-4 text-[15px] font-medium text-primary transition duration-150 hover:bg-soft aria-pressed:bg-primary aria-pressed:text-on-primary">
            {label}
          </button>
        ))}
      </div>
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton rows={3} /> : data.items.length === 0 ? (
        <EmptyState title={status === 'NEW' ? 'No new enquiries' : 'Nothing here'} text="Enquiries about your available units appear here." />
      ) : (
        <>
          <ul className="space-y-4">
            {data.items.map((e) => <EnquiryCard key={`${e.id}-${e.status}`} enquiry={e} onSaved={(message) => { toast(message); refetch() }} />)}
          </ul>
          <Pagination data={data} />
        </>
      )}
    </>
  )
}
