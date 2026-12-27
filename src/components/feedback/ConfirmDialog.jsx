import { useForm } from '../../hooks/useForm'
import FormError from '../form/FormError'
import AppButton from '../ui/AppButton'
import AppDialog from '../ui/AppDialog'

/** Says what will happen before it happens. Mount it only while it is open. */
export default function ConfirmDialog({ title, children, action, onConfirm, onClose }) {
  const form = useForm({})
  return (
    <AppDialog open onClose={onClose} title={title}>
      <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-5">
        <p>{children}</p>
        <FormError>{form.formError}</FormError>
        <div className="flex flex-wrap justify-end gap-3">
          <AppButton variant="soft" onClick={onClose}>Cancel</AppButton>
          <AppButton type="submit" loading={form.saving}>{action}</AppButton>
        </div>
      </form>
    </AppDialog>
  )
}
