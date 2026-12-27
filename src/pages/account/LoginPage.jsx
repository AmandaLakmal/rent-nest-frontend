import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { login } from '../../api/auth'
import FormError from '../../components/form/FormError'
import PasswordField from '../../components/form/PasswordField'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import AccountPage from '../../layouts/AccountPage'
import { goHome, homePath } from '../../utils/roles'
import { email, required } from '../../utils/rules'

export default function LoginPage() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const message = useLocation().state?.message
  const [alreadyLoggedIn] = useState(Boolean(user))
  const form = useForm({ email: '', password: '' }, { email, password: required('Enter your password') })
  if (alreadyLoggedIn && user) return <Navigate to={homePath(user)} replace />

  const submit = form.handleSubmit(async (values) => {
    const found = await login(values)
    setUser(found)
    goHome(found, navigate)
  })

  return (
    <AccountPage
      title="Log in"
      intro="For landlords, managers, tenants and workers."
      footer={<>New landlord or company? <TextLink to="/signup">Create an account</TextLink></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {message && <p role="status" className="rounded-control bg-paid px-4 py-3 font-medium text-on-paid">{message}</p>}
        <FormError>{form.formError}</FormError>
        <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <PasswordField label="Password" autoComplete="current-password" {...form.field('password')} />
        <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Log in</AppButton>
        <p className="text-center"><TextLink to="/forgot-password">Forgot your password?</TextLink></p>
      </form>
    </AccountPage>
  )
}
