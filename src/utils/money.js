const whole = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 })
const cents = new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 50000 -> "Rs. 50,000" and 7200.5 -> "Rs. 7,200.50" */
export function formatRupees(amount) {
  const value = Number(amount)
  return `Rs. ${(Number.isInteger(value) ? whole : cents).format(value)}`
}
