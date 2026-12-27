import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router'
import ThemeProvider from './context/ThemeProvider'
import { router } from './router'

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: 'easeOut' }}>
        <RouterProvider router={router} />
      </MotionConfig>
    </ThemeProvider>
  )
}
