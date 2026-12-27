import { formatDate } from '../../utils/dates'
import StatusBadge from '../ui/StatusBadge'

const looks = { DRAFT: ['waiting', 'Draft'], ACTIVE: ['good', 'Active'], ENDED: ['off', 'Ended'], TERMINATED: ['off', 'Ended early'] }

/** `endingOn` is given when an active lease will end early. */
export default function LeaseStatusBadge({ status, endingOn }) {
  if (status === 'ACTIVE' && endingOn) return <StatusBadge look="waiting">Ends early, {formatDate(endingOn)}</StatusBadge>
  const [look, label] = looks[status]
  return <StatusBadge look={look}>{label}</StatusBadge>
}
