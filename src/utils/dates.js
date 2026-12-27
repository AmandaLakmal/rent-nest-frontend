const zone = { timeZone: 'Asia/Colombo' }
const date = new Intl.DateTimeFormat('en-GB', { ...zone, day: 'numeric', month: 'long', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-GB', { ...zone, hour: 'numeric', minute: '2-digit', hour12: true })

/** "5 December 2026", always in Sri Lankan time. */
export const formatDate = (value) => date.format(new Date(value))
/** "5 December 2026, 2:30 pm" */
export const formatDateTime = (value) => `${formatDate(value)}, ${time.format(new Date(value))}`
