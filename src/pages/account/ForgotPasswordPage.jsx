import { useState } from 'react'
import { forgotPassword } from '../../api/auth'
import FormError from '../../components/form/FormError'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useForm } from '../../hooks/useForm'
import AccountPage from '../../layouts/AccountPage'
import { email } from '../../utils/rules'

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('')
  const form = useForm({ email: '' }, { email })
  const back = <TextLink to="/login">Back to log in</TextLink>

  if (sentTo) {
    return (
      <AccountPage title="Check your email" footer={back}>
        <p role="status">If {sentTo} has an account, we have sent a link to choose a new password. The link works for 1 hour.</p>
      </AccountPage>
    )
  }
  const submit = form.handleSubmit(async (values) => {
    await forgotPassword(values)
    setSentTo(values.email.trim())
  })
  return (
    <AccountPage title="Forgot your password?" intro="Enter your email and we will send you a link to choose a new one." footer={back}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormError>{form.formError}</FormError>
        <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Send the link</AppButton>
      </form>
    </AccountPage>
  )
}
