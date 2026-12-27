import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/auth-context'
import { ToastContext } from '../../context/toast-context'
import { oneYearFrom, ordinal } from '../../utils/dates'
import LeaseFormPage from './LeaseFormPage'

const options = { units: [{ id: 3, name: 'Annexe A', propertyName: 'Lake House', monthlyRent: 45000, status: 'AVAILABLE' }], tenants: [{ id: 9, fullName: 'Kamala Silva' }] }
let sent

beforeEach(() => {
  sent = []
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, request) => {
    if (request.method === 'POST') sent.push(JSON.parse(request.body))
    const body = path.endsWith('/options') ? options : path.endsWith('/tours') ? ['create-lease'] : { id: 5 }
    return { ok: true, status: 200, json: async () => body }
  })
})
afterEach(() => vi.unstubAllGlobals())

test('fills in the rent and a one-year term, then saves a draft', async () => {
  const router = createMemoryRouter([
    { path: '/landlord/leases/new', element: <LeaseFormPage /> },
    { path: '/landlord/leases/:id', element: <p>Lease opened</p> },
  ], { initialEntries: ['/landlord/leases/new?unit=3'] })
  render(
    <AuthContext value={{ user: { role: 'COMPANY_ADMIN' } }}>
      <ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>
    </AuthContext>,
  )
  const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
  expect((await screen.findByLabelText('Monthly rent')).value).toBe('45,000')

  fireEvent.click(screen.getByText('Save draft'))
  expect(screen.getByText('Choose the tenant', { selector: 'p' })).toBeTruthy()
  expect(sent).toHaveLength(0)

  type('Tenant', '9')
  type('First day', '2027-01-01')
  expect(screen.getByLabelText('Last day').value).toBe('2027-12-31')
  type('Deposit', '90000')
  fireEvent.click(screen.getByText('Add a clause'))
  fireEvent.click(screen.getByText('Save draft'))
  expect(screen.getByText('Write clause 1, or remove it')).toBeTruthy()
  type('Clause 1', 'No smoking inside.')
  fireEvent.click(screen.getByText('Save draft'))
  expect(await screen.findByText('Lease opened')).toBeTruthy()
  expect(sent[0]).toMatchObject({ unitId: 3, tenantId: 9, startDate: '2027-01-01', endDate: '2027-12-31', rent: '45000', deposit: '90000', dueDay: 1, clauses: ['No smoking inside.'] })
})

test('dates are worked out by the calendar', () => {
  expect(oneYearFrom('2027-03-01')).toBe('2028-02-29')
  expect(oneYearFrom('2028-02-29')).toBe('2029-02-28')
  expect([1, 2, 3, 11, 12, 21, 22, 28].map(ordinal)).toEqual(['1st', '2nd', '3rd', '11th', '12th', '21st', '22nd', '28th'])
})
