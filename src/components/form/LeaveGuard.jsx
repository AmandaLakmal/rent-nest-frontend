import { useEffect } from 'react'
import { useBlocker } from 'react-router'
import AppButton from '../ui/AppButton'
import AppDialog from '../ui/AppDialog'

/** Asks before a page with unsaved changes is left. */
export default function LeaveGuard({ form }) {
  const { hasUnsavedChanges } = form
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    currentLocation.pathname !== nextLocation.pathname && hasUnsavedChanges())

  useEffect(() => {
    const warn = (event) => {
      if (hasUnsavedChanges()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  })

  return (
    <AppDialog
      open={blocker.state === 'blocked'}
      onClose={() => blocker.reset?.()}
      title="Leave without saving?"
      actions={
        <>
          <AppButton variant="soft" onClick={() => blocker.proceed?.()}>Leave</AppButton>
          <AppButton onClick={() => blocker.reset?.()}>Stay here</AppButton>
        </>
      }
    >
      Your changes on this page will be lost.
    </AppDialog>
  )
}
