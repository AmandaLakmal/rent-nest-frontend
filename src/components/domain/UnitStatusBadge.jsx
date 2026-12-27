import StatusBadge from '../ui/StatusBadge'

const looks = { AVAILABLE: ['good', 'Available'], OCCUPIED: ['taken', 'Occupied'], UNLISTED: ['off', 'Not listed'] }

export default function UnitStatusBadge({ status }) {
  const [look, label] = looks[status]
  return <StatusBadge look={look}>{label}</StatusBadge>
}
