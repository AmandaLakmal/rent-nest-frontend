import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/auth-context'
import { ToastContext } from '../../context/toast-context'
import TenantHomePage from './TenantHomePage'

const bill = { id: 7, leaseId: 1, period: '2026-12-01', dueDate: '2026-12-05', status: 'PART_PAID', late: true, total: 51000, paid: 30000, balance: 21000, waiting: 0, available: 21000, overpaid: 0, unitName: 'Annexe A', propertyName: 'Lake House', tenantName: 'Kamala Silva' }
const invoice = {
  bill,
  lines: [{ type: 'RENT', description: 'Rent', amount: 50000 }, { type: 'LATE_FEE', description: 'Late fee', amount: 1000 }],
  payments: [{ id: 3, amount: 30000, method: 'SLIP', status: 'CONFIRMED', paidOn: '2026-12-04', createdAt: '2026-12-04T05:00:00Z' }],
  onlinePayment: true,
}
let sent, paymentStatus, online

const answer = (path) => {
  if (path === '/api/invoices/summary') return { owed: 21000, waiting: 0, openBills: 1, lateBills: 1 }
  if (path === '/api/invoices/7') return { ...invoice, onlinePayment: online }
  if (path.startsWith('/api/invoices?filter=OPEN')) return { items: [bill], totalItems: 1 }
  if (path.startsWith('/api/payments/')) return { payment: { id: 9, amount: 21000, status: paymentStatus }, bill }
  if (path === '/api/leases') return { items: [{ id: 1, status: 'ACTIVE', unitName: 'Annexe A', startDate: '2026-01-01' }], totalItems: 1 }
  // The lease itself is not part of these tests.
  if (path.startsWith('/api/leases/')) return new Promise(() => {})
  return { items: [], totalItems: 0 }
}

beforeEach(() => {
  sent = []
  online = true
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, request) => {
    if (request?.method === 'POST') sent.push([path, request.body])
    return { ok: true, status: 200, json: async () => answer(path) }
  })
})
afterEach(() => vi.unstubAllGlobals())

const open = (path) => {
  const router = createMemoryRouter([{ path: '/tenant', element: <TenantHomePage /> }], { initialEntries: [path] })
  render(
    <AuthContext value={{ user: { fullName: 'Kamala Silva', role: 'TENANT' } }}>
      <ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>
    </AuthContext>,
  )
}

test('shows what is owed and sends a slip for the full balance', async () => {
  open('/tenant')
  expect(await screen.findByText('Kamala, you owe Rs. 21,000')).toBeTruthy()
  expect((await screen.findByLabelText('Amount you paid')).value).toBe('21,000')
  expect(screen.getByText('− Rs. 30,000')).toBeTruthy()

  fireEvent.click(screen.getByText('Send slip'))
  expect(screen.getByText('Choose a photo or PDF of the slip')).toBeTruthy()
  expect(sent).toHaveLength(0)

  const file = new File(['%PDF-1.4'], 'slip.pdf', { type: 'application/pdf' })
  fireEvent.change(screen.getByLabelText('Photo or PDF of your bank slip'), { target: { files: [file] } })
  fireEvent.click(screen.getByText('Send slip'))
  await vi.waitFor(() => expect(sent).toHaveLength(1))
  expect(sent[0][0]).toBe('/api/invoices/7/payments/slip')
  expect(sent[0][1].get('amount')).toBe('21000')
  expect(sent[0][1].get('file').name).toBe('slip.pdf')
})

test('online payment is offered only when it is ready', async () => {
  online = false
  open('/tenant')
  await screen.findByText('Send slip')
  expect(screen.queryByText('Pay online')).toBeNull()
})

test('coming back from PayHere does not claim success before the notice arrives', async () => {
  paymentStatus = 'PENDING'
  open('/tenant?payment=9')
  expect(await screen.findByText(/PayHere is confirming your payment of Rs. 21,000/)).toBeTruthy()
  expect(screen.queryByText(/is confirmed/)).toBeNull()
  paymentStatus = 'CONFIRMED'
  expect(await screen.findByText(/Your payment of Rs. 21,000 is confirmed/, {}, { timeout: 5000 })).toBeTruthy()
})
