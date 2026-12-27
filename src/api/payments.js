import { apiPost, apiUpload } from './client'

export const sendSlip = (billId, { file, ...values }) => apiUpload(`/api/invoices/${billId}/payments/slip`, file, values)
export const startOnlinePayment = (billId, values) => apiPost(`/api/invoices/${billId}/payments/online`, values)
export const confirmPayment = (id) => apiPost(`/api/payments/${id}/confirm`)
export const rejectPayment = (id, values) => apiPost(`/api/payments/${id}/reject`, values)

/** Leaves RentNest for the PayHere page. PayHere accepts only a real form. */
export function openCheckout({ action, fields }) {
  const form = document.createElement('form')
  form.method = 'post'
  form.action = action
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
}
