import { Link } from 'react-router'

export default function TextLink(props) {
  return <Link {...props} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 hover:text-primary-hover" />
}
