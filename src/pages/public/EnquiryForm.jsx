import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { sendEnquiry } from '../../api/enquiries'
import FormError from '../../components/form/FormError'
import TextAreaField from '../../components/form/TextAreaField'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import { useForm } from '../../hooks/useForm'
import { email, optional, phone, required } from '../../utils/rules'

const rules = {
  name: required('Enter your name'),
  phone: (v, all) => (!v.trim() && !all.email.trim() ? 'Enter a phone number or an email, so they can answer you' : phone(v)),
  email: optional(email),
  message: required('Write a short message'),
}

export default function EnquiryForm({ listing }) {
  const [sent, setSent] = useState(false)
  const form = useForm({ name: '', phone: '', email: '', message: 'Hello, is this place still available? I would like to see it.' }, rules)

  if (sent) {
    return (
      <div role="status" className="text-center">
        <CircleCheck size={44} className="mx-auto text-primary" aria-hidden="true" />
        <h2 className="mt-3 text-2xl">Enquiry sent</h2>
        <p className="mt-2 text-muted">{listing.companyName} will contact you about this place.</p>
      </div>
    )
  }
  const submit = form.handleSubmit(async (values) => {
    await sendEnquiry(listing.id, values)
    setSent(true)
  })
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h2 className="text-2xl">Send an enquiry</h2>
      <FormError>{form.formError}</FormError>
      <TextField label="Your name" autoComplete="name" {...form.field('name')} />
      <TextField label="Phone" type="tel" autoComplete="tel" {...form.field('phone')} />
      <TextField label="Email" hint="Phone or email is enough." type="email" autoComplete="email" {...form.field('email')} />
      <TextAreaField label="Message" {...form.field('message')} />
      <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Send enquiry</AppButton>
    </form>
  )
}
