import { CircleCheck, CircleMinus, Clock, KeyRound, TriangleAlert } from 'lucide-react'

const looks = {
  good: ['bg-paid text-on-paid', CircleCheck],
  waiting: ['bg-wait text-on-wait', Clock],
  taken: ['bg-soft text-ink', KeyRound],
  late: ['bg-late text-on-late', TriangleAlert],
  off: ['bg-soft text-muted', CircleMinus],
}

/** Icon, word and colour together, so the meaning never depends on colour alone. */
export default function StatusBadge({ look, children }) {
  const [color, Icon] = looks[look]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${color}`}>
      <Icon size={15} aria-hidden="true" />
      {children}
    </span>
  )
}
