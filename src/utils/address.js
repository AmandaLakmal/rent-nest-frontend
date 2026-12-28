const RESERVED = ['www', 'listings', 'api', 'admin', 'app', 'mail']

/** The main domain, such as "rentnest.lk". Empty in development, where there are no company addresses. */
const appDomain = () => import.meta.env.VITE_APP_DOMAIN

const siteUrl = (name, path) => {
  const { protocol, port } = window.location
  return `${protocol}//${name}.${appDomain()}${port && `:${port}`}${path}`
}

/** The company in the address: "abc" for abc.rentnest.lk, and null on the main site. */
export function companyInAddress(host = window.location.hostname) {
  const end = `.${appDomain()}`
  if (!appDomain() || !host.endsWith(end)) return null
  const name = host.slice(0, -end.length)
  return RESERVED.includes(name) ? null : name
}

export const mainUrl = (path) => siteUrl('listings', path)

/** Where the portal of this user is, or null when this address is already right. */
export function otherAddress(user, path) {
  // The system owner has a reserved subdomain, so they stay on the main site.
  const company = RESERVED.includes(user.subdomain) ? null : user.subdomain
  if (!appDomain() || companyInAddress() === company) return null
  return company ? siteUrl(company, path) : mainUrl(path)
}
