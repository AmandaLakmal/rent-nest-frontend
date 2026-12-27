import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '../../hooks/useToast'
import { preparePhoto } from '../../utils/photos'
import ConfirmDialog from '../feedback/ConfirmDialog'
import FormError from './FormError'

/** Photos of one thing, saved as soon as they are chosen. `upload(file)` returns { id, url }. */
export default function PhotoGrid({ name, initial, max = 10, upload, remove }) {
  const [photos, setPhotos] = useState(initial)
  const [progress, setProgress] = useState(null) // { done, total }
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState(null)
  const [over, setOver] = useState(false)
  const toast = useToast()
  const room = max - photos.length

  const add = async (files) => {
    if (progress || files.length === 0) return
    setError(files.length > room ? `You can have ${max} photos here, so only the first ${room} are added.` : '')
    const chosen = files.slice(0, room)
    for (let done = 0; done < chosen.length; done++) {
      setProgress({ done, total: chosen.length })
      try {
        const saved = await upload(await preparePhoto(chosen[done]))
        setPhotos((list) => [...list, saved])
      } catch (e) {
        setError(Object.values(e.fields ?? {})[0] ?? e.message)
        break
      }
    }
    setProgress(null)
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">{photos.length} of {max} photos</p>
      <FormError>{error}</FormError>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id} className="relative">
            <img src={p.url} alt={`Photo ${i + 1} of ${name}`} className="aspect-square w-full rounded-control bg-soft object-cover" />
            <button type="button" aria-label={`Remove photo ${i + 1} of ${name}`} onClick={() => setRemoving(p)} className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-control bg-brand-deep/85 text-white transition hover:bg-brand-deep">
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </li>
        ))}
        {room > 0 && (
          <li>
            <label
              onDragOver={(e) => { e.preventDefault(); setOver(true) }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); add([...e.dataTransfer.files]) }}
              className={`flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-control border-2 border-dashed border-primary p-2 text-center font-semibold text-primary transition hover:bg-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--rn-focus) ${over ? 'bg-soft' : ''}`}
            >
              {progress ? (
                <span role="status" className="flex flex-col items-center gap-2">
                  <LoaderCircle size={26} className="animate-spin" aria-hidden="true" />
                  Adding {progress.done + 1} of {progress.total}
                </span>
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <ImagePlus size={26} aria-hidden="true" />
                  <span>Add photos<span className="sr-only"> of {name}</span></span>
                </span>
              )}
              <input type="file" accept="image/jpeg,image/png" multiple disabled={Boolean(progress)} className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; add(files) }} />
            </label>
          </li>
        )}
      </ul>
      {removing && (
        <ConfirmDialog
          title="Remove this photo?"
          action="Remove photo"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await remove(removing.id)
            setPhotos((list) => list.filter((p) => p.id !== removing.id))
            setRemoving(null)
            toast('Photo removed')
          }}
        >
          It is deleted and cannot be brought back.
        </ConfirmDialog>
      )}
    </div>
  )
}
