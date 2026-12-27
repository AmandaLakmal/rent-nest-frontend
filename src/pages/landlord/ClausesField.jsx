import { CircleAlert, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AppButton from '../../components/ui/AppButton'

const COMMON = [
  'Rent is paid on or before the due day of each month.',
  'The tenant keeps the unit clean and reports damage as soon as possible.',
  'The tenant does not rent the unit to another person without written permission.',
  'Either side gives one month of written notice before ending the lease early.',
  'The deposit is returned after the move-out check, less any deductions shown with a reason.',
]

/** Numbered clauses. The number is the place in the list. */
export default function ClausesField({ value, onChange, error }) {
  const [added, setAdded] = useState(-1)
  const change = (i, text) => onChange(value.map((old, n) => (n === i ? text : old)))
  return (
    <div className="space-y-4">
      {value.length === 0 && (
        <p className="rounded-control bg-soft px-4 py-3">
          Write each rule as its own clause. You can start with common clauses, then read and change them to fit your agreement.
        </p>
      )}
      <ol className="space-y-4">
        {value.map((text, i) => (
          <li key={i} className="flex items-start gap-2 sm:gap-3">
            <span className="mt-3 w-6 shrink-0 text-right font-semibold" aria-hidden="true">{i + 1}.</span>
            <textarea
              aria-label={`Clause ${i + 1}`}
              aria-invalid={error && !text.trim() ? true : undefined}
              name={text.trim() ? undefined : 'clauses'}
              autoFocus={i === added}
              rows={2}
              maxLength={2000}
              value={text}
              onChange={(e) => change(i, e.target.value)}
              className="field-sizing-content min-h-12 w-full min-w-0 rounded-control border border-input bg-surface px-3 py-2.5 aria-invalid:border-2 aria-invalid:border-danger"
            />
            <button type="button" aria-label={`Remove clause ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))} className="grid size-11 shrink-0 place-items-center rounded-control text-primary transition hover:bg-soft">
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <AppButton variant="soft" disabled={value.length >= 50} onClick={() => { setAdded(value.length); onChange([...value, '']) }}>
          <Plus size={18} aria-hidden="true" />
          Add a clause
        </AppButton>
        {value.length === 0 && <AppButton variant="soft" onClick={() => onChange(COMMON)}>Start with common clauses</AppButton>}
      </div>
    </div>
  )
}
