export const CATEGORIES = [
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'APPLIANCE', label: 'Appliance' },
  { value: 'DOORS_LOCKS', label: 'Doors and locks' },
  { value: 'BUILDING', label: 'Building' },
  { value: 'PESTS', label: 'Pests' },
  { value: 'OTHER', label: 'Other' },
]
export const URGENCIES = [
  { value: 'URGENT', label: 'Urgent' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
]
export const categoryLabel = (value) => CATEGORIES.find((c) => c.value === value).label
export const urgencyLabel = (value) => URGENCIES.find((u) => u.value === value).label

/** True when staff closed a report because no work was needed. */
export const closedWithoutWork = (repair) => repair.status === 'CLOSED' && repair.history.at(-1).from !== 'FIXED'
