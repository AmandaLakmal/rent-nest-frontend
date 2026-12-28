import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { ToastContext } from '../../context/toast-context'
import { homePath, ROLES, roleLabel } from '../../utils/roles'
import CompaniesPage from './CompaniesPage'

afterEach(() => vi.unstubAllGlobals())

test('the system owner switches a company off after a warning', async () => {
  const sent = []
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, request) => {
    if (request?.method === 'PUT') {
      sent.push([path, JSON.parse(request.body)])
      return { ok: true, status: 204, json: async () => null }
    }
    const off = sent.length > 0
    const body = path.endsWith('/summary') ? { companies: 1, switchedOff: off ? 1 : 0, units: 12, publicHomes: off ? 0 : 3 }
      : { items: [{ id: 5, name: 'Lanka Homes', subdomain: 'lanka', joinedAt: '2026-12-01T20:00:00Z', switchedOffAt: off ? '2026-12-28T04:00:00Z' : null, users: 1, units: 12, available: 3 }], page: 0, size: 20, totalItems: 1, totalPages: 1 }
    return { ok: true, status: 200, json: async () => body }
  })
  const router = createMemoryRouter([{ path: '/owner', element: <CompaniesPage /> }], { initialEntries: ['/owner'] })
  render(<ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>)

  // 8 pm in London is already the next day in Sri Lanka.
  expect(await screen.findByText('Joined 2 December 2026')).toBeTruthy()
  expect(screen.getByText('3 available')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('Switch off Lanka Homes'))
  expect(await screen.findByText(/including tenants, are logged out now/)).toBeTruthy()
  expect(sent).toEqual([])

  fireEvent.click(screen.getAllByText('Switch off').at(-1))
  expect(await screen.findByLabelText('Switch on Lanka Homes')).toBeTruthy()
  expect(sent).toEqual([['/api/owner/companies/5/access', { on: false }]])
  await waitFor(() => expect(screen.getByText('Homes are hidden')).toBeTruthy())
})

test('the owner has a separate home, and companies cannot choose the role', () => {
  expect(homePath({ role: 'SYSTEM_OWNER' })).toBe('/owner')
  expect(roleLabel('SYSTEM_OWNER')).toBe('System owner')
  expect(ROLES.some((r) => r.value === 'SYSTEM_OWNER')).toBe(false)
})
