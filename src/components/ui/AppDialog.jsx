import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'

export default function AppDialog({ open, onClose, title, children, actions }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop transition className="fixed inset-0 bg-black/50 transition duration-200 data-closed:opacity-0" />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 sm:items-center">
        <DialogPanel
          transition
          data-tone="surface"
          className="w-full max-w-md rounded-card bg-surface p-6 text-ink shadow-dialog transition duration-200 data-closed:translate-y-4 data-closed:opacity-0"
        >
          <DialogTitle className="text-2xl">{title}</DialogTitle>
          <div className="mt-3 text-muted">{children}</div>
          {actions && <div className="mt-6 flex flex-wrap justify-end gap-3">{actions}</div>}
        </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
