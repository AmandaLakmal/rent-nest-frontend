export default function CardsSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid animate-appear grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-x-6 gap-y-7">
      {[1, 2, 3].map((n) => <div key={n} className="h-96 animate-pulse rounded-card bg-soft" />)}
    </div>
  )
}
