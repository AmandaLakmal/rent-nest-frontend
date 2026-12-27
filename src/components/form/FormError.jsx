import { CircleAlert } from 'lucide-react'

export default function FormError({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-control bg-late px-4 py-3 font-medium text-on-late">
      <CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}
