import { useRef, useState } from 'react'

/**
 * Values, errors and saving for one form.
 * `rules` is { fieldName: (value, values) => message or undefined }.
 * Field errors from the backend are shown beside the same fields.
 */
export function useForm(initial, rules = {}) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const leaveAllowed = useRef(false)

  const setValue = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const field = (name) => ({
    name,
    value: values[name],
    onChange: (value) => setValue(name, value),
    error: errors[name],
  })

  const handleSubmit = (save) => async (event) => {
    event.preventDefault()
    if (busy.current) return
    const form = event.currentTarget
    const show = (found) => {
      setErrors(found)
      const first = [...form.elements].find((e) => found[e.name])
      first?.focus()
    }

    setFormError('')
    const found = {}
    for (const [name, rule] of Object.entries(rules)) {
      const message = rule(values[name], values)
      if (message) found[name] = message
    }
    if (Object.keys(found).length) return show(found)

    busy.current = true
    setSaving(true)
    try {
      await save(values)
    } catch (error) {
      const fields = error.fields ?? {}
      const known = Object.keys(fields).some((name) => name in values)
      const shown = [...form.elements].some((e) => fields[e.name])
      if (known) show(fields)
      // A message for a field that is not on the page would be lost, so it goes to the top of the form.
      if (!shown) setFormError(Object.values(fields)[0] ?? error.message)
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  const dirty = Object.keys(values).some((name) => values[name] !== initial[name])
  /** For LeaveGuard. Call allowLeave() before opening another page after saving. */
  const hasUnsavedChanges = () => dirty && !leaveAllowed.current
  const allowLeave = () => {
    leaveAllowed.current = true
  }

  return { hasUnsavedChanges, allowLeave, values, setValue, field, formError, saving, handleSubmit }
}
