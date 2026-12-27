import { formatDate } from '../../utils/dates'
import StatusBadge from '../ui/StatusBadge'

const TYPES = [['MOVE_IN', 'Move-in'], ['MOVE_OUT', 'Move-out']]
const key = (room) => room.trim().toLowerCase()

function Room({ label, item }) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-semibold text-muted md:sr-only">{label}</p>
      {!item ? <p className="text-muted">Not recorded</p> : (
        <>
          <p className="break-words whitespace-pre-line">{item.note}</p>
          {item.photos.length > 0 && (
            <ul className="mt-2 grid grid-cols-3 gap-2">
              {item.photos.map((p, i) => (
                <li key={p.id}>
                  <a href={p.url} target="_blank" rel="noreferrer" aria-label={`Open ${label} photo ${i + 1} of ${item.room}`} className="block overflow-hidden rounded-control">
                    <img src={p.url} alt="" loading="lazy" className="aspect-square w-full bg-soft object-cover transition hover:scale-105" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

/** Move-in and move-out side by side, room by room. `footer(type, record)` adds buttons under each heading. */
export default function ConditionRecords({ records, footer }) {
  const byType = Object.fromEntries(records.map((r) => [r.type, r]))
  const rooms = new Map()
  records.forEach((r) => r.items.forEach((i) => rooms.has(key(i.room)) || rooms.set(key(i.room), i.room)))
  const find = (type, room) => byType[type]?.items.find((i) => key(i.room) === room)
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {TYPES.map(([type, label]) => {
          const record = byType[type]
          return (
            <div key={type} className="rounded-control bg-soft p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans text-lg">{label}</h3>
                {record && (record.acknowledgedAt
                  ? <StatusBadge look="good">Acknowledged</StatusBadge>
                  : <StatusBadge look="waiting">Waiting for tenant</StatusBadge>)}
              </div>
              <p className="mt-1 text-sm text-muted">{record ? `Recorded on ${formatDate(record.createdAt)}` : 'No record yet'}</p>
              {record?.tenantComment && (
                <p className="mt-2 break-words whitespace-pre-line"><span className="font-semibold">Tenant wrote:</span> {record.tenantComment}</p>
              )}
              {footer?.(type, record)}
            </div>
          )
        })}
      </div>
      {rooms.size > 0 && (
        <ul className="mt-2 divide-y divide-line">
          {[...rooms].map(([id, name]) => (
            <li key={id} className="py-4">
              <h4 className="mb-2 font-sans font-semibold break-words">{name}</h4>
              <div className="grid gap-4 md:grid-cols-2 md:gap-6">
                {TYPES.map(([type, label]) => <Room key={type} label={label} item={find(type, id)} />)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
