import { createUser, updateUser } from '../../api/users'
import FormError from '../../components/form/FormError'
import FieldShell from '../../components/form/FieldShell'
import TextField from '../../components/form/TextField'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useForm } from '../../hooks/useForm'
import { ROLES } from '../../utils/roles'
import { email, required } from '../../utils/rules'

const phone = (v) => (!v || /^\+?[0-9 ]{9,18}$/.test(v) ? undefined : 'Enter a phone number such as 077 123 4567')

/** Invites a new user, or edits `user` when it is given. Mount it only while it is open. */
export default function UserDialog({ user, isSelf, onClose, onSaved }) {
  const form = useForm(
    { fullName: user?.fullName ?? '', email: user?.email ?? '', phone: user?.phone ?? '', role: user?.role ?? '' },
    { fullName: required('Enter the name'), email: user ? () => undefined : email, phone, role: required('Choose a role') },
  )
  const submit = form.handleSubmit(async (v) => {
    if (user) {
      await updateUser(user.id, { fullName: v.fullName, phone: v.phone, role: v.role, active: user.status !== 'INACTIVE' })
      onSaved(`${v.fullName} is updated`)
    } else {
      await createUser(v)
      onSaved(`Invite sent to ${v.email}`)
    }
  })
  const { error, onChange, ...role } = form.field('role')
  const roleHelp = ROLES.find((r) => r.value === role.value)?.help

  return (
    <AppDialog open onClose={onClose} title={user ? `Edit ${user.fullName}` : 'Invite a user'}>
      <form onSubmit={submit} noValidate className="space-y-5 text-ink">
        <FormError>{form.formError}</FormError>
        <TextField label="Full name" {...form.field('fullName')} />
        {!user && <TextField label="Email" type="email" hint="We send a link to this address." {...form.field('email')} />}
        <TextField label="Phone" type="tel" optional {...form.field('phone')} />
        <FieldShell label="Role" error={error} hint={isSelf ? 'You cannot change your own role.' : roleHelp}>
          {(shared) => (
            <select {...shared} {...role} disabled={isSelf} onChange={(e) => onChange(e.target.value)}>
              <option value="">Choose a role</option>
              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          )}
        </FieldShell>
        <div className="flex flex-wrap justify-end gap-3 pt-1">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>{user ? 'Save changes' : 'Send invite'}</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}
