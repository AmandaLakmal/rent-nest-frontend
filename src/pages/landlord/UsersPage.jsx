import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { resendInvite, updateUser, usersPath } from '../../api/users'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import FormError from '../../components/form/FormError'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import StatusBadge from '../../components/ui/StatusBadge'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'
import { roleLabel } from '../../utils/roles'
import UserDialog from './UserDialog'

const statuses = {
  ACTIVE: ['good', 'Active'],
  INVITED: ['waiting', 'Invited'],
  INACTIVE: ['off', 'Inactive'],
}

/** Asks before a change to somebody's access, and says exactly what will happen. */
function AccessDialog({ user, onClose, onSaved }) {
  const removing = user.status !== 'INACTIVE'
  const form = useForm({})
  const submit = form.handleSubmit(async () => {
    await updateUser(user.id, { fullName: user.fullName, phone: user.phone, role: user.role, active: !removing })
    onSaved(removing ? `${user.fullName} can no longer log in` : `${user.fullName} can log in again`)
  })
  return (
    <AppDialog open onClose={onClose} title={removing ? `Deactivate ${user.fullName}?` : `Activate ${user.fullName}?`}>
      <form onSubmit={submit} className="space-y-5">
        <p>{removing ? 'They will be logged out now and cannot log in. Their records are kept, and you can activate them again.' : 'They will be able to log in again.'}</p>
        <FormError>{form.formError}</FormError>
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>{removing ? 'Deactivate' : 'Activate'}</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}

function UserRow({ user, isSelf, onEdit, onAccess, onResend }) {
  const [look, label] = statuses[user.status]
  const action = 'min-h-11 rounded-control px-3 font-semibold text-primary transition hover:bg-soft'
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold break-words">{user.fullName}{isSelf && <span className="font-normal text-muted"> (you)</span>}</p>
        <p className="break-all text-muted">{user.email}</p>
        {user.phone && <p className="text-muted">{user.phone}</p>}
      </div>
      <p className="w-36">{roleLabel(user.role)}</p>
      <div className="w-28"><StatusBadge look={look}>{label}</StatusBadge></div>
      <div className="-mx-3 flex flex-wrap md:w-72 md:justify-end">
        {user.status === 'INVITED' && <button type="button" className={action} onClick={onResend} aria-label={`Send the invite to ${user.fullName} again`}>Send again</button>}
        <button type="button" className={action} onClick={onEdit} aria-label={`Edit ${user.fullName}`}>Edit</button>
        {!isSelf && (
          <button type="button" className={action} onClick={onAccess} aria-label={`${user.status === 'INACTIVE' ? 'Activate' : 'Deactivate'} ${user.fullName}`}>
            {user.status === 'INACTIVE' ? 'Activate' : 'Deactivate'}
          </button>
        )}
      </div>
    </li>
  )
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const page = Math.max(0, Number.parseInt(params.get('page') ?? '0', 10) || 0)
  const { data, error, refetch } = useApi(usersPath(page))
  const [dialog, setDialog] = useState(null) // { kind: 'form' | 'access', user }
  const close = () => setDialog(null)
  const saved = (message) => {
    close()
    toast(message)
    refetch()
  }
  const resend = (user) =>
    resendInvite(user.id).then(() => toast(`Invite sent again to ${user.email}`)).catch((e) => toast(e.message))

  return (
    <>
      <title>Users | RentNest</title>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[34px]">Users</h1>
          <p className="mt-1.5 text-muted">Everyone who can log in to {me.companyName}.</p>
        </div>
        <AppButton className="w-full sm:w-auto" onClick={() => setDialog({ kind: 'form' })}>
          <UserPlus size={20} aria-hidden="true" />
          Invite a user
        </AppButton>
      </div>

      {error ? <ErrorState message={error.message} onRetry={refetch} /> : !data ? <Skeleton /> : (
        <>
          <ul className="divide-y divide-line rounded-card bg-surface shadow-card">
            {data.items.map((u) => (
              <UserRow
                key={u.id}
                user={u}
                isSelf={u.id === me.id}
                onEdit={() => setDialog({ kind: 'form', user: u })}
                onAccess={() => setDialog({ kind: 'access', user: u })}
                onResend={() => resend(u)}
              />
            ))}
          </ul>
          {data.totalPages > 1 && (
            <nav aria-label="Pages" className="mt-5 flex items-center justify-center gap-4">
              <AppButton variant="soft" disabled={page === 0} onClick={() => setParams({ page: page - 1 })}>Previous</AppButton>
              <span>Page {page + 1} of {data.totalPages}</span>
              <AppButton variant="soft" disabled={page + 1 >= data.totalPages} onClick={() => setParams({ page: page + 1 })}>Next</AppButton>
            </nav>
          )}
        </>
      )}

      {dialog?.kind === 'form' && <UserDialog user={dialog.user} isSelf={dialog.user?.id === me.id} onClose={close} onSaved={saved} />}
      {dialog?.kind === 'access' && <AccessDialog user={dialog.user} onClose={close} onSaved={saved} />}
    </>
  )
}
