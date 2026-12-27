import FieldShell from './FieldShell'

export default function SelectField({ label, hint, error, optional, onChange, options, emptyLabel, ...props }) {
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional}>
      {(shared) => (
        <select {...shared} {...props} onChange={(e) => onChange(e.target.value)}>
          {emptyLabel && <option value="">{emptyLabel}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </FieldShell>
  )
}
