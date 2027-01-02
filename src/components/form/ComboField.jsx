import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react'
import { Check, ChevronDown } from 'lucide-react'
import { Fragment, useState } from 'react'
import FieldShell from './FieldShell'

/** Options that start with the text come first, then those with a later word that starts with it. */
const search = (options, text) => {
  const typed = text.trim().toLowerCase()
  const starts = options.filter((o) => o.label.toLowerCase().startsWith(typed))
  return [...starts, ...options.filter((o) => !starts.includes(o) && o.label.toLowerCase().includes(` ${typed}`))]
}

/** A choice from a long list. Typing shows the matches, and only an option from the list can be chosen. */
export default function ComboField({ label, hint, error, optional, value, onChange, options, placeholder, name }) {
  const [text, setText] = useState('')
  const matches = text.trim() ? search(options, text) : options
  const type = (typed) => {
    setText(typed)
    const same = options.find((o) => o.label.toLowerCase() === typed.trim().toLowerCase())
    if (same || !typed.trim()) onChange(same?.value ?? '')
  }
  // Leaving the field with one match left means that match.
  const leave = () => {
    if (text.trim() && matches.length === 1) onChange(matches[0].value)
    setText('')
  }
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional}>
      {({ className, ...shared }) => (
        <Combobox value={value || null} onChange={(chosen) => { if (chosen) onChange(chosen) }} onClose={() => setText('')} immediate>
          {/* The list stays inside the field, so a guided tour does not cover it. */}
          <div className="relative">
            {/* ComboboxInput would drop aria-describedby, so the input is its own element. */}
            <ComboboxInput
              as={Fragment}
              id={shared.id}
              displayValue={(chosen) => options.find((o) => o.value === chosen)?.label ?? ''}
              onChange={(e) => type(e.target.value)}
              onBlur={leave}
            >
              <input {...shared} type="text" name={name} className={`${className} pr-12`} placeholder={placeholder} autoComplete="off" />
            </ComboboxInput>
            <ComboboxButton aria-label={`Show every ${label.toLowerCase()}`} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted">
              <ChevronDown size={20} aria-hidden="true" />
            </ComboboxButton>
            <ComboboxOptions modal={false} className="absolute inset-x-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-control border border-line bg-surface py-1 shadow-card outline-none">
              {matches.map((o) => (
                <ComboboxOption key={o.value} value={o.value} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 data-focus:bg-soft data-selected:font-semibold">
                  {({ selected }) => <>{o.label}{selected && <Check size={18} className="shrink-0 text-primary" aria-hidden="true" />}</>}
                </ComboboxOption>
              ))}
              {matches.length === 0 && <p className="px-3 py-2.5 text-muted">Nothing matches. Check the spelling.</p>}
            </ComboboxOptions>
          </div>
        </Combobox>
      )}
    </FieldShell>
  )
}
