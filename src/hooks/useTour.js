import { useCallback, useEffect } from 'react'
import { apiGet, apiPut } from '../api/client'
import { tours } from '../tours/tours'

// The menu is on the page twice, for computers and for phones. Only one can be seen.
const find = (name) => [...document.querySelectorAll(`[data-tour="${name}"]`)].find((e) => e.getClientRects().length > 0)

async function start(key) {
  const steps = tours[key]
    .filter(([name]) => find(name))
    .map(([name, title, description]) => ({ element: () => find(name), popover: { title, description } }))
  if (steps.length === 0) return null
  const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css'), import('../styles/tour.css')])
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tour = driver({
    steps,
    animate: !calm,
    popoverClass: 'rn-tour',
    showProgress: steps.length > 1,
    progressText: '{{current}} of {{total}}',
    nextBtnText: 'Next',
    prevBtnText: 'Back',
    doneBtnText: 'Done',
    onPopoverRender: ({ closeButton }) => {
      closeButton.textContent = 'Skip'
      closeButton.setAttribute('aria-label', 'Skip the tour')
    },
    // Finished or skipped: do not show it again. The page still works if this cannot be saved.
    onDestroyed: () => apiPut(`/api/me/tours/${key}`).catch(() => {}),
  })
  tour.drive()
  return tour
}

/** Shows a tour on the first visit, once `ready` is true. Returns a function that shows it again. */
export function useTour(key, ready = true) {
  useEffect(() => {
    if (!ready) return
    let left = false
    let tour
    apiGet('/api/me/tours')
      .then(async (seen) => {
        if (left || seen.includes(key)) return
        tour = await start(key)
        if (left) tour?.destroy()
      })
      .catch(() => {})
    return () => {
      left = true
      tour?.destroy()
    }
  }, [key, ready])
  return useCallback(() => start(key), [key])
}
