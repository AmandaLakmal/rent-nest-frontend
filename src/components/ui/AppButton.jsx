import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router'
import { buttonClass } from './buttonStyles'

/** A button, or a link that looks like one when `to` is given. */
export default function AppButton({ variant, className, to, loading = false, children, ...props }) {
  const classes = buttonClass(variant, className)
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" className={classes} {...props} disabled={loading || props.disabled}>
      {loading && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
