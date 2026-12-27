export default function Logo({ size = 34 }) {
  return (
    <span className="flex items-center gap-2.5 font-heading text-2xl font-bold">
      <svg width={size} height={size} viewBox="0 0 34 34" fill="none" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
        <path d="M3 17 17 4l14 13" className="stroke-accent" strokeLinejoin="round" />
        <path d="M7 19c1 8 5 11 10 11s9-3 10-11" stroke="currentColor" />
      </svg>
      RentNest
    </span>
  )
}
