import { ArrowLeft, CircleHelp } from 'lucide-react'
import { Link } from 'react-router'

/** Title, one main action, and Help when the page has a guided tour. */
export default function PageHeader({ title, text, back, action, onHelp }) {
  return (
    <header className="mb-7">
      <title>{`${title} | RentNest`}</title>
      {back && (
        <Link to={back.to} className="-mt-3 mb-1 inline-flex min-h-11 items-center gap-2 rounded-lg font-medium text-primary hover:underline">
          <ArrowLeft size={18} aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[34px] break-words">{title}</h1>
          {text && <p className="mt-1.5 text-muted">{text}</p>}
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {onHelp && (
            <button type="button" onClick={onHelp} className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-primary transition hover:bg-soft">
              <CircleHelp size={20} aria-hidden="true" />
              Show me around
            </button>
          )}
          {action}
        </div>
      </div>
    </header>
  )
}
