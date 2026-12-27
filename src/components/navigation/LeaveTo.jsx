import { useEffect } from 'react'

/** Opens a page on another address, such as the portal of a company. */
export default function LeaveTo({ url }) {
  useEffect(() => window.location.replace(url), [url])
  return null
}
