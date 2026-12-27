import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { resendInvite, updateUser, usersPath } from '../../api/users'
import ConfirmDialog from '../../components/feedback/ConfirmDialog'
import ErrorState from '../../components/feedback/ErrorState'
import Skeleton from '../../components/feedback/Skeleton'
import PageHeader from '../../components/layout/PageHeader'
import Pagination from '../../components/navigation/Pagination'
import AppButton from '../../components/ui/AppButton'
import StatusBadge from '../../components/ui/StatusBadge'
import { useApi } from '../../hooks/useApi'
import { useAuth } from '../../hooks/useAuth'
import { usePageParam } from '../../hooks/usePageParam'
import { useToast } from '../../hooks/useToast'
import { roleLabel } from '../../utils/roles'
import UserDialog from './UserDialog'

const statuses = {
  ACTIVE: ['good', 'Active'],
  INVITED: ['waiting', 'Invited'],
  INACTIVE: ['off', 'Inactive'],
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
  const page = usePageParam()
  const { data, error, refetch } = useApi(usersPath(page))
  const [dialog, setDialog] = useState(null) // { kind: 'form' | 'access', user }
  const close = () => setDialog(null)
  const removing = dialog?.user?.status !== 'INACTIVE'
  const saved = (message) => {
    close()
    toast(message)
    refetch()
  }
  const resend = (user) =>
    resendInvite(user.id).then(() => toast(`Invite sent again to ${user.email}`)).catch((e) => toast(e.message))

  return (
    <>
      <PageHeader
        title="Users"
        text={`Everyone who can log in to ${me.companyName}.`}
        action={
          <AppButton className="w-full sm:w-auto" onClick={() => setDialog({ kind: 'form' })}>
            <UserPlus size={20} aria-hidden="true" />
            Invite a user
          </AppButton>
        }
      />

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
          <Pagination data={data} />
        </>
      )}

      {dialog?.kind === 'form' && <UserDialog user={dialog.user} isSelf={dialog.user?.id === me.id} onClose={close} onSaved={saved} />}
      {dialog?.kind === 'access' && (
        <ConfirmDialog
          title={`${removing ? 'Deactivate' : 'Activate'} ${dialog.user.fullName}?`}
          action={removing ? 'Deactivate' : 'Activate'}
          onClose={close}
          onConfirm={async () => {
            const { id, fullName, phone, role } = dialog.user
            await updateUser(id, { fullName, phone, role, active: !removing })
            saved(removing ? `${fullName} can no longer log in` : `${fullName} can log in again`)
          }}
        >
          {removing
            ? 'They will be logged out now and cannot log in. Their records are kept, and you can activate them again.'
            : 'They will be able to log in again.'}
        </ConfirmDialog>
      )}
    </>
  )
}
