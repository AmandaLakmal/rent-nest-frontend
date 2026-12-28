import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { DISTRICT_OPTIONS } from '../utils/districts'
import { formatRupees } from '../utils/money'
import { FEATURE_OPTIONS, TYPE_FILTERS } from '../utils/units'

const steps = (numbers, label) => numbers.map((n) => ({ value: String(n), label: label(n) }))

export const RENTS = steps([10000, 15000, 25000, 35000, 50000, 75000, 100000, 150000, 200000, 300000, 500000], formatRupees)
export const SIZES = steps([250, 500, 750, 1000, 1500, 2000, 3000, 5000], (n) => `${n.toLocaleString('en-LK')} sq ft`)
export const BEDROOMS = steps([1, 2, 3, 4, 5], (n) => `${n} or more`)
export const BATHROOMS = steps([1, 2, 3], (n) => `${n} or more`)
export const SORTS = [
  { value: '', label: 'Newest first' },
  { value: 'RENT_LOW', label: 'Lowest rent first' },
  { value: 'RENT_HIGH', label: 'Highest rent first' },
  { value: 'LARGEST', label: 'Largest first' },
]

export const featureList = (features) => features.split(',').filter(Boolean)

/** For a "lowest" list, only steps up to the highest one chosen, and the other way round. */
export const upTo = (options, highest) => options.filter((o) => !highest || Number(o.value) <= Number(highest))
export const from = (options, lowest) => options.filter((o) => !lowest || Number(o.value) >= Number(lowest))

const allowed = (options, value) => (options.some((o) => o.value === value) ? value : '')

/** Keeps the filters in the address, so Back, refresh and shared links work. */
export function useListingFilters() {
  const [params, setParams] = useSearchParams()
  const chosen = featureList(params.get('features') ?? '')
  const filters = {
    type: allowed(TYPE_FILTERS, params.get('type')),
    district: allowed(DISTRICT_OPTIONS, params.get('district')),
    area: params.get('area') ?? '',
    minRent: allowed(RENTS, params.get('minRent')),
    maxRent: allowed(RENTS, params.get('maxRent')),
    minBedrooms: allowed(BEDROOMS, params.get('minBedrooms')),
    minBathrooms: allowed(BATHROOMS, params.get('minBathrooms')),
    minSize: allowed(SIZES, params.get('minSize')),
    maxSize: allowed(SIZES, params.get('maxSize')),
    features: FEATURE_OPTIONS.map((o) => o.value).filter((v) => chosen.includes(v)).join(','),
    photos: params.get('photos') === 'true' ? 'true' : '',
    sort: allowed(SORTS, params.get('sort')),
  }

  const setFilter = useCallback(
    (name, value) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (value) next.set(name, value)
          else next.delete(name)
          if (name === 'district') next.delete('area')
          next.delete('page')
          return next
        },
        { replace: true, preventScrollReset: true },
      ),
    [setParams],
  )
  const clear = useCallback(
    () => setParams({}, { replace: true, preventScrollReset: true }),
    [setParams],
  )
  return { filters, setFilter, clear }
}
