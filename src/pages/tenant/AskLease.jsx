import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { askAboutLease } from '../../api/ai'
import FormError from '../../components/form/FormError'
import TextField from '../../components/form/TextField'
import Card from '../../components/layout/Card'
import AppButton from '../../components/ui/AppButton'
import { useForm } from '../../hooks/useForm'
import { required } from '../../utils/rules'

const EXAMPLES = ['What happens if I pay late?', 'How do I end my lease?', 'Can I keep a pet?']

/** Answers come from the clauses of this lease, always with the exact words. */
export default function AskLease({ leaseId }) {
  const [result, setResult] = useState(null)
  const form = useForm({ question: '' }, { question: required('Write your question') })
  const submit = form.handleSubmit(async ({ question }) => {
    setResult(null)
    setResult({ asked: question, ...await askAboutLease(leaseId, question) })
  })
  return (
    <Card title="Ask about your lease" tour="ask-lease">
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError>{form.formError}</FormError>
        <TextField label="Your question" maxLength={500} autoComplete="off" {...form.field('question')} />
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((text) => (
            <button key={text} type="button" onClick={() => form.setValue('question', text)} className="min-h-11 rounded-full bg-soft px-4 text-[15px] font-medium text-primary transition hover:bg-primary hover:text-on-primary">{text}</button>
          ))}
        </div>
        <AppButton type="submit" className="w-full sm:w-auto" loading={form.saving}>{form.saving ? 'Reading your lease…' : 'Ask'}</AppButton>
      </form>
      <div role="status">
        {result && (
          <div className="mt-6 border-t border-line pt-5">
            <p className="text-sm break-words text-muted">{result.asked}</p>
            <p className="mt-1 max-w-prose text-lg break-words">{result.answer}</p>
            {result.answered && (
              <figure className="mt-4 max-w-prose rounded-control bg-soft px-4 py-3">
                <figcaption className="text-sm text-muted">Your lease says, in {result.source}</figcaption>
                <blockquote className="mt-1 break-words whitespace-pre-line">{result.quote}</blockquote>
              </figure>
            )}
          </div>
        )}
      </div>
      <p className="mt-5 flex items-center gap-2 text-sm text-muted"><Sparkles size={16} aria-hidden="true" />AI explanation, not legal advice.</p>
    </Card>
  )
}
