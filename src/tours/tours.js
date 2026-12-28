/** Steps use data-tour names. A step with no matching part on the page is left out. */
export const tours = {
  'landlord-home': [
    ['rent-month', 'Rent this month', 'See how much rent has arrived and how much is still missing.'],
    ['who-owes', 'Who has not paid', 'Late bills are first. Tap a name to open the bill.'],
    ['needs-you', 'What needs you', 'Slips to check, repairs and new enquiries. Tap one to deal with it.'],
    ['menu', 'Menu', 'Everything else is here: leases, properties, shared bills and reports.'],
  ],
  'tenant-home': [
    ['your-bill', 'Your bill', 'This is what you owe and the day it is due.'],
    ['pay', 'Ways to pay', 'Send a photo of your bank slip, or pay online when your landlord uses PayHere.'],
    ['report', 'Report a problem', 'Is something broken? Tell us here and follow the repair.'],
    ['ask-lease', 'Ask about your lease', 'Write a question in your own words. The answer shows the exact words of your lease.'],
  ],
  'add-property': [
    ['property-place', 'Name and address', 'Use a name you will recognise. The address is private: visitors never see it.'],
    ['property-area', 'District and area', 'Visitors search by district and area, so use the usual name, such as Nugegoda.'],
    ['property-landlord', 'Landlord', 'Choose who owns this property. They will see it when they log in.'],
    ['save', 'Save', 'Save the property first. Next you add the units you rent out.'],
  ],
  'create-lease': [
    ['lease-who', 'Tenant and unit', 'Choose who rents which unit. The rent of the unit is filled in for you.'],
    ['lease-dates', 'Dates', 'Choose the first day. The last day is set to one year, and you can change it.'],
    ['lease-money', 'Money', 'Enter the deposit, the day rent is due, and a late fee if you use one.'],
    ['lease-clauses', 'Clauses', 'Write the rules of the agreement. The tenant can read every clause.'],
    ['save', 'Save, then activate', 'Saving makes a draft that only staff can see. Check it, then activate it.'],
  ],
  'review-slip': [
    ['slip', 'The slip', 'Open it in full size and read the amount, the date and the account number.'],
    ['slip-details', 'What it pays', 'See the bill, and what will be left to pay after you confirm.'],
    ['slip-actions', 'Your answer', 'Confirm when the money is in your bank account. Reject it with a reason if something is wrong.'],
  ],
  'worker-home': [
    ['job', 'Your jobs', 'Each row is one job. Urgent ones are first. Tap a job to see the address and the problem.'],
  ],
  'worker-job': [
    ['job-status', 'Tell us where it is', 'Tap "Start work" when you begin, and "Mark as fixed" when it is finished.'],
    ['job-photos', 'Add photos', 'Take a photo of the finished work.'],
    ['job-cost', 'Add the cost', 'Enter the total for work and parts. The tenant does not see it.'],
  ],
  'add-unit': [
    ['unit-basics', 'The unit', 'A unit is one place you rent out, such as an annexe, a flat or a room.'],
    ['unit-rent', 'Rent', 'Enter the rent for one month. Every later change is kept in the audit log.'],
    ['unit-listing', 'Show it to visitors', 'Choose "Available" to show the unit on the public page, or keep it private for now.'],
    ['save', 'Save, then add photos', 'After you save, you can add up to 10 photos.'],
  ],
}
