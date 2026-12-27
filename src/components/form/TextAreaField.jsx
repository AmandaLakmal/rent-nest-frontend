import FieldShell from './FieldShell'

export default function TextAreaField({ label, hint, error, optional, onChange, rows = 4, ...props }) {
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional}>
      {(shared) => (
        <textarea {...shared} {...props} rows={rows} className={`${shared.className.replace('h-12 ', '')} py-2.5`} onChange={(e) => onChange(e.target.value)} />
      )}
    </FieldShell>
  )
}
