/** Tick any number of options. `value` is a list of the chosen option values. */
export default function CheckGroup({ label, options, value, onChange }) {
  const toggle = (option) => onChange(options.map((o) => o.value).filter((v) => (v === option ? !value.includes(v) : value.includes(v))))
  return (
    <fieldset>
      <legend className="mb-1.5 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-x-6">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} className="size-5 shrink-0 accent-(--rn-primary)" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
