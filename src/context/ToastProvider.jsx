import { CircleCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { ToastContext } from './toast-context'

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const show = useCallback((message) => setToast({ id: Date.now(), message }), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-8">
        <AnimatePresence>
          {toast && (
            <motion.p
              key={toast.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 rounded-control bg-brand-deep px-5 py-3.5 font-medium text-white shadow-dialog"
            >
              <CircleCheck size={20} className="shrink-0 text-accent" aria-hidden="true" />
              {toast.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </ToastContext>
  )
}
