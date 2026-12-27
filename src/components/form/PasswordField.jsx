import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import FieldShell from './FieldShell'

export default function PasswordField({ label, hint, error, onChange, ...props }) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <FieldShell label={label} hint={hint} error={error}>
      {(shared) => (
        <div className="relative">
          <input {...shared} {...props} type={visible ? 'text' : 'password'} className={`${shared.className} pr-12`} onChange={(e) => onChange(e.target.value)} />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-control text-muted"
          >
            <Icon size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </FieldShell>
  )
}
