const whole = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 })
const cents = new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** The space never breaks, so an amount stays on one line. 50000 -> "Rs. 50,000" and 7200.5 -> "Rs. 7,200.50" */
export function formatRupees(amount) {
  const value = Number(amount)
  return `Rs.\u00a0${(Number.isInteger(value) ? whole : cents).format(value)}`
}
