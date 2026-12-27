import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApi } from '../../hooks/useApi'
import { formatRupees } from '../../utils/money'

const EVERY = 3000
const TRIES = 40

function Note({ look, Icon, spin, children }) {
  return (
    <p role="status" className={`mb-6 flex items-start gap-3 rounded-control px-4 py-3 font-medium ${look}`}>
      <Icon size={22} className={`mt-0.5 shrink-0 ${spin ? 'animate-spin' : ''}`} aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/**
 * Shown when the tenant comes back from PayHere. Coming back proves nothing, so this asks our backend until
 * PayHere's own notice has arrived.
 */
export default function OnlineResult({ paymentId, onFinished }) {
  const cancelled = paymentId === 'cancelled'
  const { data, error, refetch } = useApi(cancelled ? null : `/api/payments/${encodeURIComponent(paymentId)}`)
  const [tries, setTries] = useState(0)
  const status = data?.payment.status

  useEffect(() => {
    if (status !== 'PENDING' || tries >= TRIES) return
    const timer = setTimeout(() => {
      setTries((n) => n + 1)
      refetch()
    }, EVERY)
    return () => clearTimeout(timer)
  }, [status, tries, refetch])

  useEffect(() => {
    if (status && status !== 'PENDING') onFinished()
  }, [status, onFinished])

  if (cancelled) return <Note look="bg-wait text-on-wait" Icon={CircleAlert}>You left the payment page, so nothing was paid.</Note>
  if (error || !data) return null
  const amount = formatRupees(data.payment.amount)
  if (status === 'CONFIRMED') return <Note look="bg-paid text-on-paid" Icon={CircleCheck}>Thank you. Your payment of {amount} is confirmed.</Note>
  if (status === 'FAILED') return <Note look="bg-late text-on-late" Icon={CircleAlert}>The payment of {amount} did not go through. You can try again.</Note>
  if (tries >= TRIES) return <Note look="bg-wait text-on-wait" Icon={CircleAlert}>PayHere has not confirmed {amount} yet. Please do not pay again. Come back later to see the result.</Note>
  return <Note look="bg-wait text-on-wait" Icon={LoaderCircle} spin>PayHere is confirming your payment of {amount}. This can take a minute.</Note>
}
