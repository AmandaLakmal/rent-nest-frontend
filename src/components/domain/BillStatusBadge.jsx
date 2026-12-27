import StatusBadge from '../ui/StatusBadge'

const looks = { UNPAID: ['waiting', 'To pay'], PART_PAID: ['waiting', 'Part paid'], PAID: ['good', 'Paid'] }

export default function BillStatusBadge({ bill }) {
  const [look, label] = bill.late ? ['late', 'Late'] : looks[bill.status]
  return <StatusBadge look={look}>{label}</StatusBadge>
}
