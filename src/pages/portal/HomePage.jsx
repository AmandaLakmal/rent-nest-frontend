import EmptyState from '../../components/feedback/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router'

const today = () =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'Asia/Colombo' }).format(new Date())

const text = {
  TENANT: 'Your bill, payments, repairs and lease will appear here.',
  WORKER: 'Repair jobs assigned to you will appear here.',
}

/** A simple start page. The real dashboards replace it as their features are built. */
export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const admin = user.role === 'COMPANY_ADMIN'
  return (
    <>
      <title>Home | RentNest</title>
      <h1 className="text-[34px]">Hello, {user.fullName.split(' ')[0]}</h1>
      <p className="mt-1.5 mb-8 text-muted">{today()}</p>
      {admin ? (
        <EmptyState
          title="Start by inviting your team"
          text="Add managers, landlords, tenants and workers. Each person gets an email to choose a password."
          actionLabel="Invite a user"
          onAction={() => navigate('/landlord/users')}
        />
      ) : (
        <EmptyState title="Your account is ready" text={text[user.role] ?? 'Your properties, rent and repairs will appear here.'} />
      )}
    </>
  )
}
