import { UNIT_TYPES } from '../../data/listingOptions'

const options = [{ value: '', label: 'All' }, ...UNIT_TYPES]

export default function TypeFilter({ value, onChange }) {
  return (
    <div role="group" aria-label="Property type" className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="h-11 rounded-full border border-primary px-4 text-[15px] font-medium text-primary transition duration-150 hover:bg-soft aria-pressed:bg-primary aria-pressed:text-on-primary"
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
