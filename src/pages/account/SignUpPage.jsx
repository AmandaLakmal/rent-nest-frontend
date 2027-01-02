import { useState } from 'react'
import { useNavigate } from 'react-router'
import { signUp } from '../../api/auth'
import FormError from '../../components/form/FormError'
import PasswordField from '../../components/form/PasswordField'
import TextField from '../../components/form/TextField'
import FilterTabs from '../../components/navigation/FilterTabs'
import AppButton from '../../components/ui/AppButton'
import TextLink from '../../components/ui/TextLink'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import AccountPage from '../../layouts/AccountPage'
import { goHome } from '../../utils/roles'
import { email, newPassword, required } from '../../utils/rules'

const toAddress = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30).replace(/^-+|-+$/g, '')

const KINDS = [['ALONE', 'I work alone'], ['COMPANY', 'We are a company']]
const forCompany = (rule) => (value, values) => (values.kind === 'COMPANY' ? rule(value) : undefined)

const rules = {
  companyName: forCompany(required('Enter your company name')),
  subdomain: forCompany((v) => (/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(v) ? undefined : 'Use 3 to 30 small letters, numbers or hyphens')),
  fullName: required('Enter your name'),
  email,
  password: newPassword,
}

export default function SignUpPage() {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [ownAddress, setOwnAddress] = useState(false)
  const form = useForm({ kind: 'ALONE', companyName: '', subdomain: '', fullName: '', email: '', password: '' }, rules)
  const company = form.values.kind === 'COMPANY'

  const changeCompany = (name) => {
    form.setValue('companyName', name)
    if (!ownAddress) form.setValue('subdomain', toAddress(name))
  }
  const changeAddress = (value) => {
    setOwnAddress(true)
    form.setValue('subdomain', value.toLowerCase())
  }
  const submit = form.handleSubmit(async ({ kind, companyName, subdomain, ...person }) => {
    // Without a company, the backend makes the name and the web address from the person's name.
    const user = await signUp(kind === 'COMPANY' ? { companyName, subdomain, ...person } : person)
    setUser(user)
    goHome(user, navigate)
  })

  return (
    <AccountPage
      title="Create an account"
      intro="For landlords, with or without a company. Tenants and workers get an invite by email instead."
      footer={<>Already have an account? <TextLink to="/login">Log in</TextLink></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormError>{form.formError}</FormError>
        <div>
          <p className="mb-1.5 text-[15px] font-semibold">How do you rent out?</p>
          <FilterTabs label="How do you rent out?" options={KINDS} value={form.values.kind} onChange={(kind) => form.setValue('kind', kind)} />
        </div>
        {company && (
          <>
            <TextField label="Company name" autoComplete="organization" {...form.field('companyName')} onChange={changeCompany} />
            <TextField
              label="Web address"
              hint={`Your own RentNest address, for your team and tenants: ${form.values.subdomain || 'your-name'}.${import.meta.env.VITE_APP_DOMAIN || 'example.com'}`}
              autoCapitalize="none"
              spellCheck={false}
              {...form.field('subdomain')}
              onChange={changeAddress}
            />
          </>
        )}
        <TextField label="Your name" autoComplete="name" {...form.field('fullName')} />
        <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <PasswordField label="Password" hint="At least 8 characters." autoComplete="new-password" {...form.field('password')} />
        <AppButton type="submit" className="h-12 w-full" loading={form.saving}>Create account</AppButton>
      </form>
    </AccountPage>
  )
}
