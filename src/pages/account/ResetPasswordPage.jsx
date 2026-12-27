import { useNavigate } from 'react-router'
import { resetPassword } from '../../api/auth'
import FormError from '../../components/form/FormError'
import PasswordField from '../../components/form/PasswordField'
import AppButton from '../../components/ui/AppButton'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useLinkToken } from '../../hooks/useLinkToken'
import AccountPage from '../../layouts/AccountPage'
import { newPassword } from '../../utils/rules'
import BadLink from './BadLink'

export default function ResetPasswordPage() {
  const token = useLinkToken()
  const { reload } = useAuth()
  const navigate = useNavigate()
  const form = useForm({ password: '' }, { password: newPassword })
  if (!token) return <BadLink text="Open the link in your email again, or ask for a new one." to="/forgot-password" action="Get a new link" />

  const submit = form.handleSubmit(async ({ password }) => {
    await resetPassword({ token, password })
    // The change ends every session, including one open in this browser.
    await reload()
    navigate('/login', { replace: true, state: { message: 'Your password is changed. Log in with the new one.' } })
  })
  return (
    <AccountPage title="Choose a new password">
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormError>{form.formError}</FormError>
        <PasswordField label="New password" hint="At least 8 characters." autoComplete="new-password" {...form.field('password')} />
        <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Save password</AppButton>
      </form>
    </AccountPage>
  )
}
