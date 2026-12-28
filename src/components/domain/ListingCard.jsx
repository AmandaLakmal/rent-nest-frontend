import { MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { placeName } from '../../utils/districts'
import { formatRupees } from '../../utils/money'
import { typeImage, unitFacts } from '../../utils/units'
import AppButton from '../ui/AppButton'

export default function ListingCard({ listing }) {
  const path = `/listings/${listing.id}`
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-dialog">
      <div className="overflow-hidden">
        <img
          src={listing.photos[0] ?? typeImage(listing.type)}
          alt=""
          width="380"
          height="210"
          loading="lazy"
          className="aspect-[38/21] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <p className="font-heading text-2xl font-semibold">
          {formatRupees(listing.monthlyRent)}{' '}
          <span className="font-sans text-[15px] font-normal text-muted">a month</span>
        </p>
        <h3 className="mt-1.5 font-sans text-[17px] leading-snug break-words">
          {/* The whole card opens the listing. */}
          <Link to={path} className="after:absolute after:inset-0 after:rounded-card">{listing.title}</Link>
        </h3>
        <p className="mt-1 mb-4 flex items-start gap-1.5 text-muted">
          <MapPin size={16} className="mt-1 shrink-0" aria-hidden="true" />
          {[placeName(listing), ...unitFacts(listing)].join(' · ')}
        </p>
        <AppButton variant="soft" className="relative mt-auto w-full" to={`${path}#enquiry`} aria-label={`Send an enquiry about ${listing.title}`}>
          Send an enquiry
        </AppButton>
      </div>
    </article>
  )
}
