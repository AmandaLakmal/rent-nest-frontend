import { ArrowLeft, MapPin } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import CardsSkeleton from '../../components/feedback/CardsSkeleton'
import ErrorState from '../../components/feedback/ErrorState'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { placeName } from '../../utils/districts'
import { formatRupees } from '../../utils/money'
import { FEATURE_OPTIONS, typeLabel, unitFacts } from '../../utils/units'
import EnquiryForm from './EnquiryForm'
import Gallery from './Gallery'

export default function ListingPage() {
  const { id } = useParams()
  const { hash } = useLocation()
  const { data: home, error, refetch } = useApi(`/api/public/listings/${encodeURIComponent(id)}`)
  // On a phone, "Send an enquiry" goes straight to the form once it is on the page.
  const enquiry = useCallback((element) => {
    if (element && hash === '#enquiry') element.scrollIntoView({ block: 'start' })
  }, [hash])

  if (error?.status === 404 || error?.status === 400) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <title>No longer available | RentNest</title>
        <h1 className="text-4xl">This place is no longer available</h1>
        <p className="mt-3 mb-6 text-lg text-muted">It may be rented now. There may be another place you like.</p>
        <AppButton to="/#homes">See available places</AppButton>
      </div>
    )
  }
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-5 pb-16 sm:px-6">
      <Link to="/#homes" className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-lg font-medium text-primary hover:underline">
        <ArrowLeft size={18} aria-hidden="true" />
        All available places
      </Link>
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !home ? <CardsSkeleton /> : (
        <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[1fr_380px]">
          <title>{`${home.title} | RentNest`}</title>
          <article className="min-w-0">
            <Gallery key={home.id} listing={home} />
            <h1 className="mt-6 text-[34px] break-words">{home.title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-lg text-muted">
              <MapPin size={18} className="shrink-0" aria-hidden="true" />
              {placeName(home)}
            </p>
            <p className="mt-4 font-heading text-3xl font-semibold">
              {formatRupees(home.monthlyRent)} <span className="font-sans text-base font-normal text-muted">a month</span>
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {[typeLabel(home.type), ...unitFacts(home), ...FEATURE_OPTIONS.filter((o) => home.features.includes(o.value)).map((o) => o.label)].map((fact) => (
                <li key={fact} className="rounded-lg bg-soft px-3 py-1.5 font-medium">{fact}</li>
              ))}
            </ul>
            {home.description && <p className="mt-6 max-w-prose break-words whitespace-pre-line">{home.description}</p>}
            <p className="mt-6 text-muted">Listed by {home.companyName}. They will give you the exact address when you contact them.</p>
          </article>
          <aside ref={enquiry} id="enquiry" data-tone="surface" className="scroll-mt-4 rounded-card bg-surface p-6 shadow-card lg:sticky lg:top-6">
            <EnquiryForm key={home.id} listing={home} />
          </aside>
        </div>
      )}
    </div>
  )
}
