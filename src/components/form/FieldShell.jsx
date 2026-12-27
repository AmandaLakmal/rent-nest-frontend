import { CircleAlert } from 'lucide-react'
import { useId } from 'react'

/** Label, hint and error for any input. The child is a function that receives the shared props. */
export default function FieldShell({ label, hint, error, optional, children }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        className:
          'h-12 w-full rounded-control border border-input bg-surface px-3 text-ink disabled:border-line disabled:bg-soft disabled:opacity-100 aria-invalid:border-2 aria-invalid:border-danger',
      })}
      {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}
