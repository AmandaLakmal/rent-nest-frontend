import { useState } from 'react'
import { useLocation } from 'react-router'

/** Reads the one-time token after '#' in an email link. */
export function useLinkToken() {
  const { hash } = useLocation()
  const [token] = useState(() => new URLSearchParams(hash.slice(1)).get('token') ?? '')
  return token
}
