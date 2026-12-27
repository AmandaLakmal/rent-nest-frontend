import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/auth-context'
import { ToastContext } from '../../context/toast-context'
import RepairPage from './RepairPage'
import ReportRepairPage from './ReportRepairPage'

let repair, sent
const at = '2026-12-05T05:00:00Z'
const fixed = {
  id: 4, title: 'Kitchen tap leaking', category: 'PLUMBING', urgency: 'URGENT', status: 'FIXED', unitName: 'Annexe A', propertyName: 'Lake House',
  worker: { id: 8, fullName: 'Nimal Perera' }, cost: null, createdAt: at, photos: [],
  history: [{ from: null, to: 'REPORTED', by: 'Kamala Silva', at }, { from: 'REPORTED', to: 'ASSIGNED', by: 'Admin', at, note: 'Nimal Perera' }, { from: 'ASSIGNED', to: 'IN_PROGRESS', by: 'Nimal Perera', at }, { from: 'IN_PROGRESS', to: 'FIXED', by: 'Nimal Perera', at }],
}

beforeEach(() => {
  sent = []
  repair = fixed
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, request) => {
    if (['POST', 'PUT'].includes(request?.method) && !path.includes('/tours')) sent.push([path, request.body])
    const body = path.endsWith('/tours') ? ['worker-job'] : path.endsWith('/options') ? { units: [{ id: 2, name: 'Annexe A', propertyName: 'Lake House' }], workers: [] } : repair
    return { ok: true, status: 200, json: async () => body }
  })
})
afterEach(() => vi.unstubAllGlobals())

const open = (role, path) => {
  const router = createMemoryRouter([{ path: '/new', element: <ReportRepairPage /> }, { path: '/tenant/repairs/:id', element: <RepairPage /> }], { initialEntries: [path] })
  render(
    <AuthContext value={{ user: { fullName: 'Kamala Silva', role } }}>
      <ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>
    </AuthContext>,
  )
}

test('a tenant reopens a repair only with a reason, and never sees the cost', async () => {
  open('TENANT', '/tenant/repairs/4')
  fireEvent.click(await screen.findByText('It is not fixed'))
  expect(screen.queryByText('Total cost')).toBeNull()
  expect(screen.queryByText('Close the repair')).toBeNull()
  fireEvent.click(await screen.findByText('Open again'))
  expect(await screen.findByText('Write the reason')).toBeTruthy()
  expect(sent).toHaveLength(0)
  fireEvent.change(screen.getByLabelText('What is still wrong?'), { target: { value: 'It still drips' } })
  fireEvent.click(screen.getByText('Open again'))
  await vi.waitFor(() => expect(sent).toHaveLength(1))
  expect(sent[0][0]).toBe('/api/maintenance/4/status')
  expect(JSON.parse(sent[0][1])).toEqual({ status: 'ASSIGNED', note: 'It still drips' })
})

test('a worker gets one next step', async () => {
  repair = { ...fixed, status: 'ASSIGNED', history: fixed.history.slice(0, 2), address: '12 Lake Road', reporterName: 'Kamala Silva', reporterPhone: '077 123 4567' }
  open('WORKER', '/tenant/repairs/4')
  expect(await screen.findByText('Start work')).toBeTruthy()
  expect(screen.getByText('077 123 4567').closest('a').getAttribute('href')).toBe('tel:0771234567')
  expect(screen.queryByText('Change the worker')).toBeNull()
  expect(screen.queryByText('Urgency')).toBeNull()
})

test('a report needs only what is wrong', async () => {
  open('TENANT', '/new')
  fireEvent.click(await screen.findByText('Send report'))
  expect(screen.getByText('Write what is wrong')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('What is wrong?'), { target: { value: 'Kitchen tap leaking' } })
  fireEvent.click(screen.getByText('Send report'))
  expect(await screen.findByText('Marked as fixed')).toBeTruthy()
  expect(JSON.parse(sent[0][1])).toEqual({ unitId: 2, title: 'Kitchen tap leaking', description: '', urgency: 'MEDIUM' })
})

const open1 = { ...fixed, status: 'REPORTED', worker: null, history: fixed.history.slice(0, 1), cost: 500 }

test('a tenant answers the question of the repair helper', async () => {
  repair = { ...open1, suggestion: { question: 'Is water on the floor?', answer: null } }
  open('TENANT', '/tenant/repairs/4')
  fireEvent.change(await screen.findByLabelText('Is water on the floor?', { exact: false }), { target: { value: 'Only a little' } })
  fireEvent.click(screen.getByText('Send answer'))
  await vi.waitFor(() => expect(sent).toHaveLength(1))
  expect(sent[0]).toEqual(['/api/maintenance/4/answer', JSON.stringify({ answer: 'Only a little' })])
})

test('a suggestion changes nothing until staff use it', async () => {
  repair = { ...open1, category: 'OTHER', urgency: 'MEDIUM', suggestion: { category: 'PLUMBING', urgency: 'URGENT', summary: 'The kitchen tap leaks.', question: 'Is water on the floor?', answer: null } }
  open('COMPANY_ADMIN', '/tenant/repairs/4')
  expect(await screen.findByText('Not answered yet')).toBeTruthy()
  expect(sent).toHaveLength(0)
  fireEvent.click(screen.getByText('Use this'))
  await vi.waitFor(() => expect(sent).toHaveLength(1))
  expect(JSON.parse(sent[0][1])).toEqual({ category: 'PLUMBING', urgency: 'URGENT', cost: 500 })
})
