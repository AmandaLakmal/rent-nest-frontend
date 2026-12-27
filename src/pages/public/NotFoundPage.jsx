import AppButton from '../../components/ui/AppButton'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <title>Page not found | RentNest</title>
      <h1 className="text-4xl">We can&apos;t find this page</h1>
      <p className="mt-3 mb-6 text-lg text-muted">It may not be ready yet, or the address may be wrong.</p>
      <AppButton to="/">Go to the listings</AppButton>
    </div>
  )
}
