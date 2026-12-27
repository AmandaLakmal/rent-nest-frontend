import AppButton from '../../components/ui/AppButton'
import AccountPage from '../../layouts/AccountPage'

export default function BadLink({ text, to, action }) {
  return (
    <AccountPage title="This link is not complete" intro={text}>
      <AppButton to={to} className="w-full">{action}</AppButton>
    </AccountPage>
  )
}
