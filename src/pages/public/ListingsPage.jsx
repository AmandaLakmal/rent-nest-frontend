import { SlidersHorizontal } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import ListingCard from '../../components/domain/ListingCard'
import TypeFilter from '../../components/domain/TypeFilter'
import CardsSkeleton from '../../components/feedback/CardsSkeleton'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import SelectField from '../../components/form/SelectField'
import Pagination from '../../components/navigation/Pagination'
import { buttonClass } from '../../components/ui/buttonStyles'
import { useApi } from '../../hooks/useApi'
import { SORTS, useListingFilters } from '../../hooks/useListingFilters'
import { usePageParam } from '../../hooks/usePageParam'
import { DISTRICT_OPTIONS } from '../../utils/districts'
import ActiveFilters from './ActiveFilters'
import LandlordSection from './LandlordSection'
import ListingsHero from './ListingsHero'
import MoreFilters from './MoreFilters'

export default function ListingsPage() {
  const { filters, setFilter, clear } = useListingFilters()
  const [open, setOpen] = useState(false)
  const page = usePageParam()
  const query = new URLSearchParams(Object.entries({ ...filters, page }).filter(([, value]) => value))
  const { data, error, refetch } = useApi(`/api/public/listings?${query}`, { keepPrevious: true })
  const places = useApi('/api/public/listings/areas').data ?? []
  // Two districts can have a town with the same name, so each name is listed once.
  const areas = [...new Set(places.filter((p) => !filters.district || p.district === filters.district).map((p) => p.area))]
  // A shared link can name a place that has nothing to rent now. Keep it visible in the list.
  const areaOptions = filters.area && !areas.includes(filters.area) ? [filters.area, ...areas] : areas
  const districtOptions = DISTRICT_OPTIONS.filter((d) => d.value === filters.district || places.some((p) => p.district === d.value))
  const filtered = Object.entries(filters).some(([name, value]) => name !== 'sort' && value)

  return (
    <>
      <title>RentNest: places to rent in Sri Lanka</title>
      <ListingsHero filters={filters} setFilter={setFilter} districts={districtOptions} areas={areaOptions} />

      <section id="homes" aria-labelledby="homes-title" className="mx-auto max-w-[1200px] scroll-mt-4 px-4 pt-14 pb-16 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="homes-title" className="text-[34px]">Available now</h2>
            <p className="mt-1.5 min-h-6 text-muted" aria-live="polite">
              {data && (data.totalItems === 1 ? '1 place' : `${data.totalItems} places`)}
            </p>
          </div>
          <TypeFilter value={filters.type} onChange={(v) => setFilter('type', v)} />
        </div>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <button type="button" aria-expanded={open} aria-controls="more-filters" onClick={() => setOpen(!open)} className={buttonClass('soft', 'h-12')}>
            <SlidersHorizontal size={18} aria-hidden="true" />
            {open ? 'Hide filters' : 'More filters'}
          </button>
          <div className="w-52"><SelectField label="Sort by" options={SORTS} value={filters.sort} onChange={(v) => setFilter('sort', v)} /></div>
        </div>
        {open && <MoreFilters id="more-filters" filters={filters} setFilter={setFilter} />}
        <ActiveFilters filters={filters} setFilter={setFilter} clear={clear} />

        {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <CardsSkeleton /> : data.items.length === 0 ? (
          filtered
            ? <EmptyState title="No homes match these filters." text="Remove a filter, or try another place or rent." actionLabel="Clear the filters" onAction={clear} />
            : <EmptyState title="No places are listed right now." text="Please look again soon." />
        ) : (
          <>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-x-6 gap-y-7">
              <AnimatePresence mode="popLayout" initial={false}>
                {data.items.map((home) => (
                  <motion.li key={home.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
                    <ListingCard listing={home} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Pagination data={data} />
          </>
        )}
      </section>

      <LandlordSection />
    </>
  )
}
