export default function Skeleton({ rows = 4 }) {
  return (
    <div role="status" aria-label="Loading" className="animate-appear space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-control bg-soft" />
      ))}
    </div>
  )
}
