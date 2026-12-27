import { useState } from 'react'
import { typeImage } from '../../utils/units'

export default function Gallery({ listing }) {
  const [chosen, setChosen] = useState(0)
  const { photos, title } = listing
  if (photos.length === 0) {
    return (
      <figure>
        <img src={typeImage(listing.type)} alt="" className="aspect-[38/21] w-full rounded-card object-cover" />
        <figcaption className="mt-2 text-sm text-muted">Drawing only. No photos yet.</figcaption>
      </figure>
    )
  }
  return (
    <div>
      <img src={photos[chosen]} alt={`${title}, photo ${chosen + 1} of ${photos.length}`} className="aspect-[3/2] w-full rounded-card bg-soft object-contain" />
      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {photos.map((photo, i) => (
            <li key={photo}>
              <button type="button" aria-label={`Show photo ${i + 1}`} aria-pressed={i === chosen} onClick={() => setChosen(i)} className="block w-full overflow-hidden rounded-control border-3 border-transparent aria-pressed:border-primary">
                <img src={photo} alt="" loading="lazy" className="aspect-square w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
