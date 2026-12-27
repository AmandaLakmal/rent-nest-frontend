import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import ListingCard from '../../components/domain/ListingCard'
import TypeFilter from '../../components/domain/TypeFilter'
import EmptyState from '../../components/feedback/EmptyState'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { filterListings, sampleListings } from '../../data/sampleListings'
import { useListingFilters } from '../../hooks/useListingFilters'
import LandlordSection from './LandlordSection'
import ListingsHero from './ListingsHero'

export default function ListingsPage() {
  const { filters, setFilter, clear } = useListingFilters()
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const homes = filterListings(sampleListings, filters)
  const closeEnquiry = () => setEnquiryOpen(false)

  return (
    <>
      <title>RentNest: places to rent in Colombo</title>
      <ListingsHero filters={filters} setFilter={setFilter} />

      <section id="homes" aria-labelledby="homes-title" className="mx-auto max-w-[1200px] scroll-mt-4 px-4 pt-14 pb-16 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="homes-title" className="text-[34px]">Available now</h2>
            <p className="mt-1.5 text-muted">
              <span aria-live="polite">{homes.length === 1 ? '1 place.' : `${homes.length} places.`}</span> Sample listings.
            </p>
          </div>
          <TypeFilter value={filters.type} onChange={(v) => setFilter('type', v)} />
        </div>

        {homes.length === 0 ? (
          <EmptyState title="No homes match these filters." text="Try another area or a higher rent." actionLabel="Clear the filters" onAction={clear} />
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-x-6 gap-y-7">
            <AnimatePresence mode="popLayout" initial={false}>
              {homes.map((home) => (
                <motion.li key={home.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
                  <ListingCard listing={home} onEnquire={() => setEnquiryOpen(true)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <LandlordSection />

      <AppDialog
        open={enquiryOpen}
        onClose={closeEnquiry}
        title="Enquiries open soon"
        actions={<AppButton onClick={closeEnquiry}>Back to listings</AppButton>}
      >
        This is a sample listing, so nothing was sent. You will be able to contact landlords here when real listings are added.
      </AppDialog>
    </>
  )
}
