import EmptyState from '../../components/feedback/EmptyState'
import PageHeader from '../../components/layout/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { formatDate } from '../../utils/dates'

/** The first page of workers until repairs are built. */
export default function HomePage() {
  const { user } = useAuth()
  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(' ')[0]}`} text={formatDate(new Date())} />
      <EmptyState title="Your account is ready" text="Repair jobs assigned to you will appear here." />
    </>
  )
}
