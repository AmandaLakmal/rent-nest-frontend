import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router'
import AuthProvider from './context/AuthProvider'
import ThemeProvider from './context/ThemeProvider'
import ToastProvider from './context/ToastProvider'
import { router } from './router'

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: 'easeOut' }}>
        <AuthProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </AuthProvider>
      </MotionConfig>
    </ThemeProvider>
  )
}
