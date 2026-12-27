/** `options` is [[value, label], ...]. */
export default function FilterTabs({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="mb-6 flex flex-wrap gap-2">
      {options.map(([option, text]) => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className="h-11 rounded-full border border-primary px-4 text-[15px] font-medium text-primary transition duration-150 hover:bg-soft aria-pressed:bg-primary aria-pressed:text-on-primary">
          {text}
        </button>
      ))}
    </div>
  )
}
