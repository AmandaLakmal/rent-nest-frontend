import { MapPin } from 'lucide-react'
import { formatRupees } from '../../utils/money'
import AppButton from '../ui/AppButton'

export default function ListingCard({ listing, onEnquire }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-dialog">
      <div className="overflow-hidden">
        <img
          src={listing.image}
          alt=""
          width="380"
          height="210"
          className="h-auto w-full transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <p className="font-heading text-2xl font-semibold">
          {formatRupees(listing.monthlyRent)}{' '}
          <span className="font-sans text-[15px] font-normal text-muted">a month</span>
        </p>
        <h3 className="mt-1.5 font-sans text-[17px] leading-snug">{listing.title}</h3>
        <p className="mt-1 mb-4 flex items-center gap-1.5 text-muted">
          <MapPin size={16} className="shrink-0" aria-hidden="true" />
          {[listing.area, ...listing.details].join(' · ')}
        </p>
        <AppButton
          variant="soft"
          className="mt-auto w-full"
          onClick={() => onEnquire(listing)}
          aria-label={`Send an enquiry about ${listing.title}`}
        >
          Send an enquiry
        </AppButton>
      </div>
    </article>
  )
}
