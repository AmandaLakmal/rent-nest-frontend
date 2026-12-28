import CheckGroup from '../../components/form/CheckGroup'
import SelectField from '../../components/form/SelectField'
import { BATHROOMS, BEDROOMS, featureList, from, SIZES, upTo } from '../../hooks/useListingFilters'
import { FEATURE_OPTIONS } from '../../utils/units'

export default function MoreFilters({ id, filters, setFilter }) {
  const select = (name, label, options) => (
    <SelectField label={label} emptyLabel="Any" options={options} value={filters[name]} onChange={(v) => setFilter(name, v)} />
  )
  return (
    <div id={id} role="group" aria-label="More filters" className="mb-5 space-y-5 rounded-card bg-soft p-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {select('minBedrooms', 'Bedrooms', BEDROOMS)}
        {select('minBathrooms', 'Bathrooms', BATHROOMS)}
        {select('minSize', 'Smallest size', upTo(SIZES, filters.maxSize))}
        {select('maxSize', 'Largest size', from(SIZES, filters.minSize))}
      </div>
      <CheckGroup label="The home must have" options={FEATURE_OPTIONS} value={featureList(filters.features)} onChange={(v) => setFilter('features', v.join(','))} />
      <CheckGroup label="Show only" options={[{ value: 'true', label: 'Homes with photos' }]} value={[filters.photos]} onChange={(v) => setFilter('photos', v.join(''))} />
    </div>
  )
}
