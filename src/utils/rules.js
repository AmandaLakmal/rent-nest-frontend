export const required = (message) => (value) => (value?.trim() ? undefined : message)

export const email = (value) => {
  if (!value.trim()) return 'Enter the email'
  return /^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : 'Enter a valid email, such as name@example.com'
}

export const newPassword = (value) => (value.length >= 8 ? undefined : 'Use at least 8 characters')

export const phone = (value) =>
  !value || /^\+?[0-9 ]{9,18}$/.test(value) ? undefined : 'Enter a phone number such as 077 123 4567'

/** Checks a field only when something is typed in it. */
export const optional = (rule) => (value, values) => (value.trim() ? rule(value, values) : undefined)

export const wholeNumber = (message, max) => (value) =>
  /^\d+$/.test(value) && Number(value) <= max ? undefined : message

export const money = (value) => (Number(value) > 0 ? undefined : 'Enter an amount more than 0')
