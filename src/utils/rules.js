export const required = (message) => (value) => (value?.trim() ? undefined : message)

export const email = (value) => {
  if (!value.trim()) return 'Enter the email'
  return /^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : 'Enter a valid email, such as name@example.com'
}

export const newPassword = (value) => (value.length >= 8 ? undefined : 'Use at least 8 characters')
