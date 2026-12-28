import { motion } from 'motion/react'
import street from '../../assets/illustrations/street.svg'
import SelectField from '../../components/form/SelectField'
import { buttonClass } from '../../components/ui/buttonStyles'
import { from, RENTS, upTo } from '../../hooks/useListingFilters'

export default function ListingsHero({ filters, setFilter, districts, areas }) {
  return (
    <section data-tone="brand" className="bg-brand text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-x-12 gap-y-7 px-4 pt-8 pb-7 sm:px-6 lg:pt-11">
        <motion.div className="min-w-0 flex-1 basis-80 lg:basis-[420px]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-[clamp(38px,5vw,60px)] leading-[1.05] tracking-[-0.01em]">
            Find your next home in Sri Lanka
          </h1>
          <p className="mt-4 max-w-[480px] text-lg text-on-brand-muted">
            Houses, annexes, apartments, boarding rooms and shops, listed by the people who manage them.
          </p>
        </motion.div>
        <motion.div
          data-tone="surface"
          className="grid w-full min-w-0 grid-cols-2 items-end gap-3.5 rounded-card bg-surface p-5 text-ink lg:w-[500px]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <div className="min-w-0">
            <SelectField label="District" emptyLabel="Any district" options={districts} value={filters.district} onChange={(v) => setFilter('district', v)} />
          </div>
          <div className="min-w-0">
            <SelectField label="Area" emptyLabel="Any area" options={areas.map((a) => ({ value: a, label: a }))} value={filters.area} onChange={(v) => setFilter('area', v)} />
          </div>
          <div className="min-w-0">
            <SelectField label="Lowest rent" emptyLabel="Any" options={upTo(RENTS, filters.maxRent)} value={filters.minRent} onChange={(v) => setFilter('minRent', v)} />
          </div>
          <div className="min-w-0">
            <SelectField label="Highest rent" emptyLabel="Any" options={from(RENTS, filters.minRent)} value={filters.maxRent} onChange={(v) => setFilter('maxRent', v)} />
          </div>
          <a href="#homes" className={buttonClass('primary', 'col-span-2 h-12 px-3 whitespace-nowrap')}>See homes</a>
        </motion.div>
      </div>
      <img
        src={street}
        alt="A street of tiled-roof houses, an apartment block, a shop and palm trees"
        width="1280"
        height="300"
        className="h-48 w-full object-cover object-bottom sm:h-[300px]"
      />
    </section>
  )
}
