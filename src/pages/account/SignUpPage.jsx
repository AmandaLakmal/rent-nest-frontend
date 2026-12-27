import { useState } from 'react'
import { useNavigate } from 'react-router'
import { signUp } from '../../api/auth'
import FormError from '../../components/form/FormError'
import PasswordField from '../../components/form/PasswordField'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import AccountPage from '../../layouts/AccountPage'
import { goHome } from '../../utils/roles'
import { email, newPassword, required } from '../../utils/rules'

const toAddress = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30).replace(/^-+|-+$/g, '')

const rules = {
  companyName: required('Enter your company name, or your own name'),
  subdomain: (v) => (/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(v) ? undefined : 'Use 3 to 30 small letters, numbers or hyphens'),
  fullName: required('Enter your name'),
  email,
  password: newPassword,
}

export default function SignUpPage() {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [ownAddress, setOwnAddress] = useState(false)
  const form = useForm({ companyName: '', subdomain: '', fullName: '', email: '', password: '' }, rules)

  const changeCompany = (name) => {
    form.setValue('companyName', name)
    if (!ownAddress) form.setValue('subdomain', toAddress(name))
  }
  const changeAddress = (value) => {
    setOwnAddress(true)
    form.setValue('subdomain', value.toLowerCase())
  }
  const submit = form.handleSubmit(async (values) => {
    const user = await signUp(values)
    setUser(user)
    goHome(user, navigate)
  })

  return (
    <AccountPage
      title="Create an account"
      intro="For landlords and property companies. Tenants and workers get an invite by email instead."
      footer={<>Already have an account? <TextLink to="/login">Log in</TextLink></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormError>{form.formError}</FormError>
        <TextField label="Company name" hint="If you work alone, use your own name." autoComplete="organization" {...form.field('companyName')} onChange={changeCompany} />
        <TextField
          label="Web address"
          hint={`Your own RentNest address, for your team and tenants: ${form.values.subdomain || 'your-name'}.${import.meta.env.VITE_APP_DOMAIN || 'example.com'}`}
          autoCapitalize="none"
          spellCheck={false}
          {...form.field('subdomain')}
          onChange={changeAddress}
        />
        <TextField label="Your name" autoComplete="name" {...form.field('fullName')} />
        <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <PasswordField label="Password" hint="At least 8 characters." autoComplete="new-password" {...form.field('password')} />
        <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Create account</AppButton>
      </form>
    </AccountPage>
  )
}
