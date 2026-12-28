import { otherAddress } from './address'

export const ROLES = [
  { value: 'PROPERTY_MANAGER', label: 'Property manager', help: 'Daily work for the properties you assign' },
  { value: 'LANDLORD', label: 'Landlord', help: 'Sees and manages the properties they own' },
  { value: 'TENANT', label: 'Tenant', help: 'Pays rent and reports problems' },
  { value: 'WORKER', label: 'Worker', help: 'Does the repair jobs you assign' },
  { value: 'COMPANY_ADMIN', label: 'Admin', help: 'Can do everything, including managing users' },
]

// Not in ROLES, because a company cannot give it to anybody.
export const roleLabel = (role) => role === 'SYSTEM_OWNER' ? 'System owner' : ROLES.find((r) => r.value === role)?.label ?? role
export const STAFF = ['COMPANY_ADMIN', 'PROPERTY_MANAGER', 'LANDLORD']

export function homePath(user) {
  if (user.role === 'SYSTEM_OWNER') return '/owner'
  if (user.role === 'TENANT') return '/tenant'
  return user.role === 'WORKER' ? '/worker' : '/landlord'
}

/** In production every company has its own address. In development there are no subdomains. */
export function goHome(user, navigate) {
  const url = otherAddress(user, homePath(user))
  if (url) window.location.assign(url)
  else navigate(homePath(user), { replace: true })
}
