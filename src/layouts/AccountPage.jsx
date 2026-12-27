/** The card used by login, sign-up and the account link pages. */
export default function AccountPage({ title, intro, children, footer }) {
  return (
    <div className="bg-soft px-4 py-10 sm:py-16">
      <title>{`${title} | RentNest`}</title>
      <div data-tone="surface" className="mx-auto max-w-md rounded-card bg-surface p-6 shadow-card sm:p-8">
        <h1 className="text-3xl">{title}</h1>
        {intro && <p className="mt-2 text-muted">{intro}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 border-t border-line pt-4 text-center">{footer}</div>}
      </div>
    </div>
  )
}
