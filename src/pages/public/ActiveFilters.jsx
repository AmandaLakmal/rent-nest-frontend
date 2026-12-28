import { X } from 'lucide-react'
import { BATHROOMS, BEDROOMS, featureList, RENTS, SIZES } from '../../hooks/useListingFilters'
import { DISTRICT_OPTIONS } from '../../utils/districts'
import { FEATURE_OPTIONS, TYPE_FILTERS } from '../../utils/units'

const labelOf = (options, value) => options.find((o) => o.value === value)?.label

/** The filters that are on. Each button switches one off. */
export default function ActiveFilters({ filters, setFilter, clear }) {
  const names = {
    type: labelOf(TYPE_FILTERS, filters.type),
    district: labelOf(DISTRICT_OPTIONS, filters.district),
    area: filters.area,
    minRent: `From ${labelOf(RENTS, filters.minRent)}`,
    maxRent: `Up to ${labelOf(RENTS, filters.maxRent)}`,
    minBedrooms: `Bedrooms: ${labelOf(BEDROOMS, filters.minBedrooms)}`,
    minBathrooms: `Bathrooms: ${labelOf(BATHROOMS, filters.minBathrooms)}`,
    minSize: `From ${labelOf(SIZES, filters.minSize)}`,
    maxSize: `Up to ${labelOf(SIZES, filters.maxSize)}`,
    photos: 'With photos',
  }
  const features = featureList(filters.features)
  const active = [
    ...Object.keys(names).filter((name) => filters[name]).map((name) => ({ key: name, label: names[name], remove: () => setFilter(name, '') })),
    ...features.map((f) => ({ key: f, label: labelOf(FEATURE_OPTIONS, f), remove: () => setFilter('features', features.filter((other) => other !== f).join(',')) })),
  ]
  if (active.length === 0) return null
  return (
    <div role="group" aria-label="Filters that are on" className="mb-6 flex flex-wrap items-center gap-2">
      {active.map((a) => (
        <button key={a.key} type="button" onClick={a.remove} aria-label={`Remove filter: ${a.label}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-soft px-4 text-[15px] font-medium text-primary transition hover:bg-primary hover:text-on-primary">
          {a.label}
          <X size={16} aria-hidden="true" />
        </button>
      ))}
      <button type="button" onClick={clear} className="min-h-11 px-3 font-semibold text-primary hover:underline">Clear all</button>
    </div>
  )
}
