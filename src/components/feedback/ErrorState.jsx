import AppButton from '../ui/AppButton'

export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-card bg-late px-6 py-10 text-center text-on-late">
      <p className="text-lg font-semibold">{message}</p>
      <AppButton className="mt-4" onClick={onRetry}>Try again</AppButton>
    </div>
  )
}
