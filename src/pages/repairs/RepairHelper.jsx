import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { suggestRepair } from '../../api/ai'
import { answerQuestion, updateRepair } from '../../api/repairs'
import FormError from '../../components/form/FormError'
import TextAreaField from '../../components/form/TextAreaField'
import Card from '../../components/layout/Card'
import AppButton from '../../components/ui/AppButton'
import { useApi } from '../../hooks/useApi'
import { useForm } from '../../hooks/useForm'
import { categoryLabel, urgencyLabel } from '../../utils/repairs'
import { required } from '../../utils/rules'

const Note = ({ children }) => <p className="mt-5 flex items-center gap-2 text-sm text-muted"><Sparkles size={16} className="shrink-0" aria-hidden="true" />{children}</p>
const Fact = ({ name, children }) => <div><dt className="text-sm text-muted">{name}</dt><dd className="font-semibold break-words whitespace-pre-line">{children}</dd></div>

function QuestionForm({ repair, onChanged }) {
  const form = useForm({ answer: '' }, { answer: required('Write your answer') })
  const submit = form.handleSubmit(async ({ answer }) => {
    await answerQuestion(repair.id, answer)
    onChanged('Thank you. The worker will see your answer')
  })
  return (
    <Card title="One question for you">
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError>{form.formError}</FormError>
        <TextAreaField label={repair.suggestion.question} hint="Your answer helps the worker to bring the right tools." rows={2} maxLength={500} {...form.field('answer')} />
        <AppButton type="submit" loading={form.saving}>Send answer</AppButton>
      </form>
      <Note>Question written by AI from your report.</Note>
    </Card>
  )
}

/** A button that shows its own error, for one call. */
function ActionButton({ action, children, ...props }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const run = async () => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-5 space-y-4">
      <FormError>{error}</FormError>
      <AppButton variant="soft" loading={busy} onClick={run} {...props}>{children}</AppButton>
    </div>
  )
}

/**
 * The AI part of a repair. It only helps: without AI, or when it fails, the page works as before.
 * The tenant sees one question, staff see a suggestion, and the worker sees the short version.
 */
export default function RepairHelper({ repair, role, onLoaded, onChanged }) {
  const { suggestion, status, id } = repair
  const tenant = role === 'TENANT'
  const worker = role === 'WORKER'
  const open = status !== 'CLOSED'
  const justReported = useLocation().state?.reported === true
  const canAsk = open && !suggestion && !worker && (justReported || !tenant)
  const ready = useApi(canAsk ? '/api/ai/status' : null).data?.ready === true
  const [failed, setFailed] = useState(false)
  const asked = useRef(false)
  const askNow = canAsk && ready && justReported && !failed

  useEffect(() => {
    if (!askNow || asked.current) return
    asked.current = true
    suggestRepair(id).then(onLoaded).catch(() => setFailed(true))
  }, [askNow, id, onLoaded])

  if (!suggestion) {
    if (askNow) return <p role="status" className="mb-6 rounded-control bg-soft px-4 py-3">Report saved. Checking if the worker needs to know more…</p>
    if (!canAsk || !ready || tenant) return null
    return (
      <Card title="Repair helper">
        <p>AI can suggest the kind of work and the urgency, and ask the tenant one question.</p>
        <ActionButton action={async () => { await suggestRepair(id); onLoaded() }}>Get a suggestion</ActionButton>
      </Card>
    )
  }

  const { category, urgency, summary, question, answer } = suggestion
  if (tenant) {
    if (!question) return null
    if (!answer) return open ? <QuestionForm repair={repair} onChanged={onChanged} /> : null
    return <Card title="Your answer"><dl><Fact name={question}>{answer}</Fact></dl></Card>
  }
  const same = category === repair.category && urgency === repair.urgency
  return (
    <Card title={worker ? 'In short' : 'Repair helper'}>
      <p className="mb-5 max-w-prose text-lg break-words">{summary}</p>
      <dl className="grid gap-4 sm:grid-cols-2">
        {!worker && <Fact name="Suggested kind of work">{categoryLabel(category)}</Fact>}
        {!worker && <Fact name="Suggested urgency">{urgencyLabel(urgency)}</Fact>}
        {question && <div className="sm:col-span-2"><Fact name={question}>{answer ?? 'Not answered yet'}</Fact></div>}
      </dl>
      {!worker && open && !same && (
        <ActionButton action={async () => { await updateRepair(id, { category, urgency, cost: repair.cost }); onChanged('Kind of work and urgency changed') }}>Use this</ActionButton>
      )}
      <Note>{worker ? 'Written by AI from the report. Check it at the home.' : same ? 'Suggested by AI. The repair already uses it.' : 'Suggested by AI. Nothing changes until you press "Use this".'}</Note>
    </Card>
  )
}
