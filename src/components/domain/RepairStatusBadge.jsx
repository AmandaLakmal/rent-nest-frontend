import StatusBadge from '../ui/StatusBadge'

const looks = {
  REPORTED: ['late', 'Needs a worker'],
  ASSIGNED: ['waiting', 'Assigned'],
  IN_PROGRESS: ['waiting', 'In progress'],
  FIXED: ['good', 'Fixed'],
  CLOSED: ['off', 'Closed'],
}

export default function RepairStatusBadge({ status }) {
  const [look, label] = looks[status]
  return <StatusBadge look={look}>{label}</StatusBadge>
}
