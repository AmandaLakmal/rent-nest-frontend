import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { formatMonth, formatShortMonth } from '../../utils/dates'
import { formatRupees } from '../../utils/money'

const axis = { fill: 'var(--rn-muted)', fontSize: 14 }

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { month, income } = payload[0].payload
  return (
    <div className="rounded-control border border-line bg-surface px-3.5 py-2.5 shadow-dialog">
      <p className="text-sm text-muted">{formatMonth(month)}</p>
      <p className="font-semibold">{formatRupees(income)}</p>
    </div>
  )
}

/** `months` is [{ month, income }]. The same numbers can be opened as a table. */
export default function IncomeChart({ months }) {
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const long = months.length > 12
  const data = months.map((m) => ({ ...m, value: Number(m.income) }))
  // Room for the longest label. The top line can be a little above the highest bar.
  const labelWidth = 12 + 8.5 * (Math.max(...data.map((d) => d.value)) * 1.4).toLocaleString('en-LK', { maximumFractionDigits: 0 }).length
  return (
    <>
      <div aria-hidden="true" className="h-64">
        <ResponsiveContainer>
          <BarChart data={data} accessibilityLayer={false} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--rn-line)" />
            <XAxis dataKey="month" tickFormatter={(m) => formatShortMonth(m, long)} tick={axis} tickLine={false} axisLine={{ stroke: 'var(--rn-line)' }} minTickGap={8} />
            <YAxis tickFormatter={(v) => v.toLocaleString('en-LK')} tick={axis} tickLine={false} axisLine={false} width={labelWidth} tickCount={5} />
            <Tooltip content={<Tip />} cursor={{ fill: 'var(--rn-soft)' }} />
            <Bar dataKey="value" fill="var(--rn-primary)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={!calm} animationDuration={400} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold text-primary underline underline-offset-4">Show the numbers</summary>
        <table className="mt-2 w-full max-w-md">
          <thead><tr className="border-b border-line text-left text-sm text-muted"><th scope="col" className="py-2 font-normal">Month</th><th scope="col" className="py-2 text-right font-normal">Income</th></tr></thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className="border-b border-line last:border-0"><th scope="row" className="py-2 text-left font-normal">{formatMonth(m.month)}</th><td className="py-2 text-right font-semibold tabular-nums">{formatRupees(m.income)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}
