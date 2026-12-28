import { Archive, Pencil, Plus, UserCog } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { archiveProperty } from '../../api/properties'
import UnitStatusBadge from '../../components/domain/UnitStatusBadge'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { formatRupees } from '../../utils/money'
import { typeImage, typeLabel, unitFacts } from '../../utils/units'
import ManagersDialog from './ManagersDialog'
import { placeName } from '../../utils/districts'

function UnitCard({ unit }) {
  return (
    <Link to={`/landlord/properties/units/${unit.id}`} className="flex h-full gap-4 rounded-card bg-surface p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-dialog">
      <img src={unit.photos[0]?.url ?? typeImage(unit.type)} alt="" className="size-24 shrink-0 rounded-control bg-soft object-cover sm:size-28" />
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-lg leading-snug break-words">{unit.name}</h3>
        <p className="mt-0.5 text-muted">{[typeLabel(unit.type), ...unitFacts(unit)].join(' · ')}</p>
        <p className="mt-1 mb-2 font-semibold">{formatRupees(unit.monthlyRent)} <span className="font-normal text-muted">a month</span></p>
        <UnitStatusBadge status={unit.status} />
      </div>
    </Link>
  )
}

export default function PropertyPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [dialog, setDialog] = useState(null)
  const { data: property, error, refetch } = useApi(`/api/properties/${id}`)
  const back = { to: '/landlord/properties', label: 'All properties' }
  if (!property) {
    return (
      <>
        <PageHeader title="Property" back={back} />
        {error ? <ErrorState message={error.message} onRetry={refetch} /> : <Skeleton />}
      </>
    )
  }
  const newUnit = `/landlord/properties/${id}/units/new`
  return (
    <>
      <PageHeader
        title={property.name}
        text={property.address}
        back={back}
        action={property.units.length > 0 && <AppButton to={newUnit} className="w-full sm:w-auto"><Plus size={20} aria-hidden="true" />Add a unit</AppButton>}
      />
      <section aria-label="Details" className="mb-9 rounded-card bg-soft p-5">
        <dl className="grid gap-4 sm:grid-cols-3">
          <div><dt className="text-sm text-muted">Area</dt><dd className="font-medium break-words">{placeName(property)}</dd></div>
          <div><dt className="text-sm text-muted">Landlord</dt><dd className="font-medium break-words">{property.landlord.fullName}</dd></div>
          <div><dt className="text-sm text-muted">Managers</dt><dd className="font-medium break-words">{property.managers.map((m) => m.fullName).join(', ') || 'None'}</dd></div>
        </dl>
        <div className="-mx-2 mt-3 flex flex-wrap">
          {[
            ['Edit details', Pencil, () => navigate(`/landlord/properties/${id}/edit`)],
            user.role === 'COMPANY_ADMIN' && ['Choose managers', UserCog, () => setDialog('managers')],
            ['Archive', Archive, () => setDialog('archive')],
          ].filter(Boolean).map(([label, Icon, onClick]) => (
            <button key={label} type="button" onClick={onClick} className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-primary transition hover:bg-surface">
              <Icon size={18} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="units-title">
        <h2 id="units-title" className="mb-4 text-2xl">Units</h2>
        {property.units.length === 0 ? (
          <EmptyState title="No units yet" text="A unit is one place you rent out, such as an annexe, a flat or a room." actionLabel="Add a unit" onAction={() => navigate(newUnit)} />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">{property.units.map((u) => <li key={u.id}><UnitCard unit={u} /></li>)}</ul>
        )}
      </section>

      {dialog === 'managers' && (
        <ManagersDialog property={property} onClose={() => setDialog(null)} onSaved={(message) => { setDialog(null); toast(message); refetch() }} />
      )}
      {dialog === 'archive' && (
        <ConfirmDialog
          title={`Archive ${property.name}?`}
          action="Archive property"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await archiveProperty(id)
            toast(`${property.name} is archived`)
            navigate('/landlord/properties', { replace: true })
          }}
        >
          The property and its units disappear from your lists and from the public page. Their records are kept.
        </ConfirmDialog>
      )}
    </>
  )
}
