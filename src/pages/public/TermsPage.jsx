import PolicyPage from './PolicyPage'

// TODO: the owner must check this text before the site goes live.
const sections = [
  [
    'What RentNest does',
    'RentNest helps landlords and property companies in Sri Lanka to list places, and to manage leases, rent, bills and repairs with their tenants and workers.',
    'RentNest is not a landlord, an agent or a bank, and it is not part of any lease. The lease is between the landlord and the tenant.',
  ],
  [
    'Your account',
    'Give correct details, keep your password private, and use only your own account. Tell your company or us quickly if you think somebody else has used it.',
    'The person who signs up a company decides who gets an account there, and can switch accounts off.',
  ],
  [
    'Listings and enquiries',
    'Companies must list only places that they may rent out, with true details and photos. RentNest does not check every listing. Visit a place and check who owns it before you pay anything.',
  ],
  [
    'Rent and payments',
    'A bank slip counts as paid only after the landlord or manager confirms it. A card payment counts only after PayHere confirms it.',
    'Questions about an amount, a late fee, a deposit or a refund are settled between the tenant and the company.',
  ],
  [
    'AI help',
    'Answers about a lease are an AI explanation, not legal advice, and can be wrong. The lease itself always decides.',
  ],
  [
    'Fair use',
    'Do not upload false slips, harmful files or anything you have no right to share. Do not try to open the records of other people, or to disturb the service. We may switch off an account that does this.',
  ],
  [
    'Changes and problems',
    'We work to keep RentNest running and correct, but we cannot promise that it is always available or free of mistakes. Keep your own copy of important documents.',
    'We may change these terms. The date at the top shows the latest version. For questions, use the contact details at the bottom of this page.',
  ],
]

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of use"
      updated="2026-12-28"
      intro="These are the rules for using RentNest. By using it, you agree to them."
      sections={sections}
    />
  )
}
