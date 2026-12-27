import { useSearchParams } from 'react-router'
import AppButton from '../ui/AppButton'

/** Keeps the page number in the address, together with any filters. */
export default function Pagination({ data }) {
  const [, setParams] = useSearchParams()
  if (data.totalPages <= 1) return null
  const open = (page) =>
    setParams((current) => {
      const next = new URLSearchParams(current)
      next.set('page', page)
      return next
    })
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      <AppButton variant="soft" disabled={data.page === 0} onClick={() => open(data.page - 1)}>Previous</AppButton>
      <span>Page {data.page + 1} of {data.totalPages}</span>
      <AppButton variant="soft" disabled={data.page + 1 >= data.totalPages} onClick={() => open(data.page + 1)}>Next</AppButton>
    </nav>
  )
}
