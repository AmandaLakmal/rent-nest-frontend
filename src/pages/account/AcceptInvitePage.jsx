import { useNavigate } from 'react-router'
import { acceptInvite } from '../../api/auth'
import FormError from '../../components/form/FormError'
import PasswordField from '../../components/form/PasswordField'
import AppButton from '../../components/ui/AppButton'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useLinkToken } from '../../hooks/useLinkToken'
import AccountPage from '../../layouts/AccountPage'
import { goHome } from '../../utils/roles'
import { newPassword } from '../../utils/rules'
import BadLink from './BadLink'

export default function AcceptInvitePage() {
  const token = useLinkToken()
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const form = useForm({ password: '' }, { password: newPassword })
  if (!token) return <BadLink text="Open the link in your invite email again, or ask for a new invite." to="/" action="Go to the listings" />

  const submit = form.handleSubmit(async ({ password }) => {
    const user = await acceptInvite({ token, password })
    setUser(user)
    goHome(user, navigate)
  })
  return (
    <AccountPage title="Welcome to RentNest" intro="Choose a password to start using your account.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormError>{form.formError}</FormError>
        <PasswordField label="Password" hint="At least 8 characters." autoComplete="new-password" {...form.field('password')} />
        <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Save and continue</AppButton>
      </form>
    </AccountPage>
  )
}
