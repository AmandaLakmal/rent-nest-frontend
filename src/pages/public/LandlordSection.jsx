import { BellRing, FileCheck2, ReceiptText, Wrench } from 'lucide-react'
import AppButton from '../../components/ui/AppButton'

const benefits = [
  [ReceiptText, 'Invoices created every month'],
  [FileCheck2, 'Bank slips checked in one place'],
  [Wrench, 'Repairs followed until they are fixed'],
  [BellRing, 'Warnings before a lease ends'],
]

export default function LandlordSection() {
  return (
    <section data-tone="accent" className="bg-accent text-on-accent">
      <div className="mx-auto grid max-w-[1200px] items-center gap-x-14 gap-y-7 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-[clamp(30px,4vw,42px)]">Do you rent out a property?</h2>
          <p className="mt-3 mb-6 max-w-[500px] text-lg">
            Keep leases, rent, bank slips and repairs together, whether you own one annexe or manage a hundred units.
          </p>
          <AppButton variant="brand" to="/signup">Create a landlord account</AppButton>
        </div>
        <ul className="divide-y divide-on-accent font-heading text-xl font-medium">
          {benefits.map(([Icon, text]) => (
            <li key={text} className="flex items-center gap-4 py-3.5">
              <Icon size={24} className="shrink-0" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
