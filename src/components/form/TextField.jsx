import FieldShell from './FieldShell'

export default function TextField({ label, hint, error, optional, onChange, ...props }) {
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional}>
      {(shared) => <input type="text" {...shared} {...props} onChange={(e) => onChange(e.target.value)} />}
    </FieldShell>
  )
}
