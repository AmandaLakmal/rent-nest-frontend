import { useState } from 'react'
import { acknowledgeRecord } from '../../api/leases'
import FormError from '../../components/form/FormError'
import TextAreaField from '../../components/form/TextAreaField'
import AppButton from '../../components/ui/AppButton'
import AppDialog from '../../components/ui/AppDialog'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../hooks/useToast'

function ReplyDialog({ record, onClose, onSaved }) {
  const form = useForm({ comment: record.tenantComment ?? '' })
  const toast = useToast()
  const send = (acknowledged) => async (values) => {
    await acknowledgeRecord(record.id, { acknowledged, comment: values.comment })
    toast(acknowledged ? 'Record acknowledged' : 'Comment sent')
    onSaved()
  }
  return (
    <AppDialog open onClose={onClose} title={record.type === 'MOVE_IN' ? 'Check the move-in record' : 'Check the move-out record'}>
      <form onSubmit={form.handleSubmit(send(true))} noValidate className="space-y-5 text-ink">
        <p className="text-muted">
          Read the notes and photos of every room first. If something is wrong, send a comment. After you acknowledge the record, nobody can change it.
        </p>
        <FormError>{form.formError}</FormError>
        <TextAreaField label="Comment" optional rows={3} maxLength={1000} {...form.field('comment')} />
        <div className="flex flex-col gap-3">
          <AppButton type="submit" loading={form.saving}>I agree with this record</AppButton>
          <AppButton variant="soft" disabled={form.saving || !form.values.comment.trim()} onClick={(e) => form.handleSubmit(send(false))({ preventDefault() {}, currentTarget: e.currentTarget.form })}>
            Only send the comment
          </AppButton>
        </div>
      </form>
    </AppDialog>
  )
}

export default function RecordReply({ record, onSaved }) {
  const [open, setOpen] = useState(false)
  if (!record || record.acknowledgedAt) return null
  return (
    <>
      <AppButton className="mt-3 w-full sm:w-auto" onClick={() => setOpen(true)}>Agree or comment</AppButton>
      {open && <ReplyDialog record={record} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); onSaved() }} />}
    </>
  )
}
