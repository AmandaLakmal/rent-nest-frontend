import { formatDate } from '../../utils/dates'

const STEPS = [['REPORTED', 'Reported'], ['ASSIGNED', 'Assigned'], ['IN_PROGRESS', 'In progress'], ['FIXED', 'Fixed']]

/** The four steps of a repair. A reopened job goes back, so each step shows the date of its last time. */
export default function RepairProgress({ repair }) {
  const closed = repair.status === 'CLOSED'
  const now = closed ? STEPS.length - 1 : STEPS.findIndex(([status]) => status === repair.status)
  const dateOf = (status) => repair.history.findLast((h) => h.to === status)?.at
  const latest = dateOf(STEPS[now][0])
  return (
    <>
      <ol aria-label="Progress" className="grid grid-cols-4 gap-1.5 text-[13px] sm:text-[15px]">
      {STEPS.map(([status, label], i) => {
        const done = i <= now
        const at = done && dateOf(status)
        return (
          <li key={status} aria-current={i === now ? 'step' : undefined} className={done ? '' : 'text-muted'}>
            <span className={`mb-2.5 block h-3 transition-colors ${i === 0 ? 'rounded-l-md' : ''} ${i === 3 ? 'rounded-r-md' : ''} ${done ? 'bg-primary' : 'bg-line'}`} aria-hidden="true" />
            <span className={done ? 'block font-semibold' : 'block'}>{i === 3 && closed ? 'Fixed, closed' : label}</span>
            {at && <span className="hidden text-muted sm:block">{formatDate(at)}</span>}
            {!done && <span className="sr-only">, not yet</span>}
          </li>
        )
      })}
    </ol>
    {/* Four dates do not fit on a phone. */}
    {latest && <p className="mt-3 text-sm text-muted sm:hidden">{STEPS[now][1]} on {formatDate(latest)}</p>}
    </>
  )
}
