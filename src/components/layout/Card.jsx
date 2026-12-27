import { useId } from 'react'

/** A titled section of a page, with an optional action beside the title. `tour` is its name for a guided tour. */
export default function Card({ title, action, tour, children }) {
  const id = useId()
  return (
    <section aria-labelledby={id} data-tour={tour} className="mb-6 rounded-card bg-surface p-5 shadow-card sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
