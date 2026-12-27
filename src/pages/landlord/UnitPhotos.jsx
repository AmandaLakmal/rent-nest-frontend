import { useCallback } from 'react'
import { useLocation } from 'react-router'
import { addPhoto, deletePhoto } from '../../api/properties'
import PhotoGrid from '../../components/form/PhotoGrid'

export default function UnitPhotos({ unit }) {
  const { hash } = useLocation()
  // A new unit opens here, because photos are the next step.
  const section = useCallback((element) => {
    if (element && hash === '#photos') element.scrollIntoView({ block: 'center' })
  }, [hash])
  return (
    <section ref={section} id="photos" aria-labelledby="photos-title" className="mt-8 max-w-2xl rounded-card bg-surface p-6 shadow-card">
      <h2 id="photos-title" className="text-2xl">Photos</h2>
      <p className="mt-1 mb-4 text-muted">The first photo is shown on the listing card.</p>
      <PhotoGrid name={unit.name} initial={unit.photos} upload={(file) => addPhoto(unit.id, file)} remove={(id) => deletePhoto(unit.id, id)} />
    </section>
  )
}
