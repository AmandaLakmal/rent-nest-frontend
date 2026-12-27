import PolicyPage from './PolicyPage'

// TODO: the owner must check this text before the site goes live. Change it when RentNest saves or shares something new.
const sections = [
  [
    'Who is responsible',
    'RentNest is run by Udawatta Software. Landlords and property companies use it to manage their rentals. The company that manages your home decides what it writes about you, so ask that company first about your lease, bills or repairs.',
  ],
  [
    'What we keep',
    'For an account: your name, email address, phone number if given, role, and a protected form of your password that nobody can read.',
    'For a rental: leases, rent bills, payments, bank slips, shared electricity and water bills, repair reports, move-in and move-out records, and the photos and files added to them.',
    'For an enquiry about a place: the name, phone number or email address, and message that you send.',
  ],
  [
    'Who can see it',
    'Each company sees only its own records. Inside a company, landlords and managers see their own properties, tenants see their own leases, bills and repairs, and workers see the jobs given to them.',
    'An enquiry goes to the company that listed the place. The public pages never show tenant details or the exact address of a place.',
  ],
  [
    'Services that help us',
    'Online payment: if you pay by card, PayHere receives your name, email address, phone number, the address of the rented property and the amount. You enter your card details at PayHere. RentNest never receives them.',
    'AI help: if it is switched on, the title and details of a repair report, or the lease and your question about it, are sent to Anthropic to prepare an answer. We do not add names, phone numbers or photos, so please do not write private details in a report or a question.',
    'We also use hosting and email services to run RentNest and to send you messages.',
  ],
  [
    'Cookies',
    'RentNest uses cookies only to keep you logged in, to protect forms, and to remember whether you chose the light or dark theme. There are no advertising cookies.',
  ],
  [
    'How long we keep it',
    'Rental and payment records are kept as a history for the company and the tenant, also after a lease ends. When an account is switched off, that person can no longer log in, but the records stay.',
  ],
  [
    'Your choices',
    'You can ask to see, correct or delete information about you. Ask the company that manages your home, or contact us with the details at the bottom of this page. Some records may have to be kept, such as payments.',
  ],
]

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy policy"
      updated="2026-12-28"
      intro="This page explains what RentNest knows about you, why, and who can see it."
      sections={sections}
    />
  )
}
