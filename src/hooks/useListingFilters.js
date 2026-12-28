import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { DISTRICT_OPTIONS } from '../utils/districts'
import { TYPE_FILTERS } from '../utils/units'

export const MAX_RENTS = [25000, 50000, 100000].map((n) => ({ value: String(n), label: `Up to Rs. ${n.toLocaleString('en-LK')}` }))

const allowed = (options, value) => (options.some((o) => o.value === value) ? value : '')

/** Keeps the filters in the address, so Back, refresh and shared links work. */
export function useListingFilters() {
  const [params, setParams] = useSearchParams()
  const filters = {
    type: allowed(TYPE_FILTERS, params.get('type')),
    district: allowed(DISTRICT_OPTIONS, params.get('district')),
    area: params.get('area') ?? '',
    maxRent: allowed(MAX_RENTS, params.get('maxRent')),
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
