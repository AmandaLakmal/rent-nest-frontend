import AppButton from '../ui/AppButton'

export default function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className="rounded-card bg-soft px-6 py-10 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {text && <p className="mt-1 text-muted">{text}</p>}
      {actionLabel && (
        <AppButton className="mt-4" onClick={onAction}>
          {actionLabel}
        </AppButton>
      )}
    </div>
  )
}
