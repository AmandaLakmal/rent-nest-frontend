import { Building2, ChevronRight, FileText, MessageSquareText, ReceiptText, TriangleAlert, Wrench } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useTour } from '../../hooks/useTour'
import { formatDate } from '../../utils/dates'
import EndingLeases from './EndingLeases'
import RentThisMonth, { LateWarnings } from './RentThisMonth'

/** The rent of this month first, then everything that waits for somebody. */
export default function StaffHomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const properties = useApi('/api/properties?size=1')
  const enquiries = useApi('/api/enquiries?status=NEW&size=1')
  const leases = useApi('/api/leases?status=ACTIVE&size=1')
  const slips = useApi('/api/payments?status=PENDING&size=1')
  const bills = useApi('/api/invoices/summary')
  const repairs = useApi('/api/maintenance?filter=OPEN&size=1')
  const ending = useApi('/api/leases/ending', { keepPrevious: true })
  const month = useApi('/api/reports/summary')
  const all = [month, properties, enquiries, leases, slips, bills, repairs, ending]
  const error = all.find((a) => a.error)?.error
  const cards = all.every((a) => a.data) && [
    { to: '/landlord/payments', Icon: ReceiptText, number: slips.data.totalItems, label: slips.data.totalItems === 1 ? 'Slip to check' : 'Slips to check' },
    { to: '/landlord/payments?bills=LATE', Icon: TriangleAlert, number: bills.data.lateBills, label: bills.data.lateBills === 1 ? 'Late bill' : 'Late bills' },
    { to: '/landlord/repairs', Icon: Wrench, number: repairs.data.totalItems, label: repairs.data.totalItems === 1 ? 'Open repair' : 'Open repairs' },
    { to: '/landlord/enquiries', Icon: MessageSquareText, number: enquiries.data.totalItems, label: enquiries.data.totalItems === 1 ? 'New enquiry' : 'New enquiries' },
    { to: '/landlord/leases?status=ACTIVE', Icon: FileText, number: leases.data.totalItems, label: leases.data.totalItems === 1 ? 'Active lease' : 'Active leases' },
    { to: '/landlord/properties', Icon: Building2, number: properties.data.totalItems, label: properties.data.totalItems === 1 ? 'Property' : 'Properties' },
  ]
  const started = Boolean(cards) && properties.data.totalItems > 0
  const showTour = useTour('landlord-home', started)
  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(' ')[0]}`} text={formatDate(new Date())} onHelp={started ? showTour : undefined} />
      {error ? <ErrorState message={error.message} onRetry={() => all.forEach((a) => a.refetch())} /> : !cards ? <Skeleton rows={2} /> : properties.data.totalItems === 0 ? (
        <EmptyState title="Start with your first property" text="Add a property, then the units you rent out. Available units appear on the public page." actionLabel="Add a property" onAction={() => navigate('/landlord/properties/new')} />
      ) : (
        <>
        <RentThisMonth report={month.data} />
        <LateWarnings warnings={month.data.warnings} />
        <EndingLeases leases={ending.data} onChanged={ending.refetch} />
        <h2 className="mb-4 text-2xl">What needs you</h2>
        <ul data-tour="needs-you" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ to, Icon, number, label }) => (
            <li key={to}>
              <Link to={to} className="flex items-center gap-4 rounded-card bg-surface p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-dialog">
                <span className="grid size-14 place-items-center rounded-control bg-soft text-primary"><Icon size={28} aria-hidden="true" /></span>
                <span className="flex-1">
                  <span className="block font-heading text-4xl font-semibold">{number}</span>
                  <span className="text-muted">{label}</span>
                </span>
                <ChevronRight size={20} className="text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        </>
      )}
    </>
  )
}
