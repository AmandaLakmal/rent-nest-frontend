import FieldShell from './FieldShell'

/** Accepts "45,000" or "45000.50". The value kept in the form has no commas. */
export default function MoneyField({ label, hint, error, optional, value, onChange, ...props }) {
  const [whole, cents] = String(value).split('.')
  const shown = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cents === undefined ? '' : `.${cents}`)
  const change = (text) => {
    const clean = text.replace(/[,\s]/g, '')
    if (/^\d*\.?\d{0,2}$/.test(clean)) onChange(clean)
  }
  return (
    <FieldShell label={label} hint={hint} error={error} optional={optional}>
      {(shared) => (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted" aria-hidden="true">Rs.</span>
          <input {...shared} {...props} type="text" inputMode="decimal" autoComplete="off" value={shown} className={`${shared.className} pl-11`} onChange={(e) => change(e.target.value)} />
        </div>
      )}
    </FieldShell>
  )
}
