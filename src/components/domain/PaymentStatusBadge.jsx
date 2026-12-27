import StatusBadge from '../ui/StatusBadge'

const looks = {
  PENDING: ['waiting', 'Waiting for check'],
  CONFIRMED: ['good', 'Confirmed'],
  REJECTED: ['late', 'Rejected'],
  FAILED: ['late', 'Failed'],
}

export default function PaymentStatusBadge({ status }) {
  const [look, label] = looks[status]
  return <StatusBadge look={look}>{label}</StatusBadge>
}
