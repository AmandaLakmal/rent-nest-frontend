const COOKIE = 'rn_theme'

// VITE_APP_DOMAIN is set in production, so every company subdomain shares the choice.
const domain = import.meta.env.VITE_APP_DOMAIN
const shared = domain ? `; domain=${domain}; Secure` : ''

/** Returns 'light', 'dark' or 'device'. */
export function readThemeChoice() {
  return document.cookie.match(/(?:^|; )rn_theme=(light|dark)/)?.[1] ?? 'device'
}

export function saveThemeChoice(choice) {
  const age = choice === 'device' ? 0 : 60 * 60 * 24 * 365
  document.cookie = `${COOKIE}=${choice}; path=/; max-age=${age}; SameSite=Lax${shared}`
}
