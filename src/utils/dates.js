const zone = { timeZone: 'Asia/Colombo' }
const date = new Intl.DateTimeFormat('en-GB', { ...zone, day: 'numeric', month: 'long', year: 'numeric' })
const month = new Intl.DateTimeFormat('en-GB', { ...zone, month: 'long', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-GB', { ...zone, hour: 'numeric', minute: '2-digit', hour12: true })

/** "5 December 2026", always in Sri Lankan time. */
export const formatDate = (value) => date.format(new Date(value))
/** "December 2026" */
export const formatMonth = (value) => month.format(new Date(value))
/** "5 December 2026, 2:30 pm" */
export const formatDateTime = (value) => `${formatDate(value)}, ${time.format(new Date(value))}`

/** Today in Sri Lanka as "2026-12-05", for date fields. */
export const today = () => new Intl.DateTimeFormat('en-CA', { ...zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

/** The last day of a one-year lease that starts on this day. */
export function oneYearFrom(day) {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCFullYear(date.getUTCFullYear() + 1)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

/** 1 → "1st", 22 → "22nd" */
export function ordinal(n) {
  const end = n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th')
  return `${n}${end}`
}
