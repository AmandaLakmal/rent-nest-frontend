import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { readThemeChoice, saveThemeChoice } from '../utils/theme'
import { ThemeContext } from './theme-context'

export default function ThemeProvider({ children }) {
  const [choice, setChoiceState] = useState(readThemeChoice)
  const deviceIsDark = useMediaQuery('(prefers-color-scheme: dark)')
  const theme = choice === 'device' ? (deviceIsDark ? 'dark' : 'light') : choice

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const setChoice = useCallback((next) => {
    saveThemeChoice(next)
    setChoiceState(next)
  }, [])

  const value = useMemo(() => ({ choice, theme, setChoice }), [choice, theme, setChoice])
  return <ThemeContext value={value}>{children}</ThemeContext>
}
