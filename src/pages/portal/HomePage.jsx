import EmptyState from '../../components/feedback/EmptyState'
import PageHeader from '../../components/layout/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { formatDate } from '../../utils/dates'

const text = {
  TENANT: 'Your bill, payments, repairs and lease will appear here.',
  WORKER: 'Repair jobs assigned to you will appear here.',
}

/** The first page of tenants and workers until their features are built. */
export default function HomePage() {
  const { user } = useAuth()
  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(' ')[0]}`} text={formatDate(new Date())} />
      <EmptyState title="Your account is ready" text={text[user.role]} />
    </>
  )
}
