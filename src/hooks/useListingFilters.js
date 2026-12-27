import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { AREAS, MAX_RENTS, UNIT_TYPES } from '../data/listingOptions'

const allowed = (options, value) => (options.some((o) => o.value === value) ? value : '')

/** Keeps the filters in the address, so Back, refresh and shared links work. */
export function useListingFilters() {
  const [params, setParams] = useSearchParams()
  const filters = {
    type: allowed(UNIT_TYPES, params.get('type')),
    area: allowed(AREAS, params.get('area')),
    maxRent: allowed(MAX_RENTS, params.get('maxRent')),
  }

  const setFilter = useCallback(
    (name, value) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (value) next.set(name, value)
          else next.delete(name)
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
