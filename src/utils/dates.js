const zone = { timeZone: 'Asia/Colombo' }
const date = new Intl.DateTimeFormat('en-GB', { ...zone, day: 'numeric', month: 'long', year: 'numeric' })
const month = new Intl.DateTimeFormat('en-GB', { ...zone, month: 'long', year: 'numeric' })
const shortMonth = new Intl.DateTimeFormat('en-GB', { ...zone, month: 'short' })
const time = new Intl.DateTimeFormat('en-GB', { ...zone, hour: 'numeric', minute: '2-digit', hour12: true })

/** "5 December 2026", always in Sri Lankan time. */
export const formatDate = (value) => date.format(new Date(value))
/** "December 2026" */
export const formatMonth = (value) => month.format(new Date(value))
/** "Dec", for the small space under a chart. */
export const formatShortMonth = (value, withYear) => shortMonth.format(new Date(value)) + (withYear ? ` ${value.slice(2, 4)}` : '')
/** "5 December 2026, 2:30 pm" */
export const formatDateTime = (value) => `${formatDate(value)}, ${time.format(new Date(value))}`

/** Today in Sri Lanka as "2026-12-05", for date fields. */
export const today = () => new Intl.DateTimeFormat('en-CA', { ...zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

/** Days for reports. `months` is 1 for this month, 6 for this month and the five before it. */
export function lastMonths(months, to = today()) {
  const date = new Date(`${to.slice(0, 7)}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() - months + 1)
  return { from: date.toISOString().slice(0, 10), to }
}

/** The first and last day of the month before this one. */
export function previousMonth(day = today()) {
  const date = new Date(`${day.slice(0, 7)}-01T00:00:00Z`)
  date.setUTCDate(0)
  const to = date.toISOString().slice(0, 10)
  return { from: `${to.slice(0, 7)}-01`, to }
}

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
