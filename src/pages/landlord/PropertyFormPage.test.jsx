import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/auth-context'
import { ToastContext } from '../../context/toast-context'
import PropertyFormPage from './PropertyFormPage'

afterEach(() => vi.unstubAllGlobals())

test('an older property needs a district before it is saved', async () => {
  const sent = []
  document.cookie = 'XSRF-TOKEN=test'
  const landlord = { id: 4, fullName: 'Nimal Perera' }
  vi.stubGlobal('fetch', async (path, request) => {
    if (request?.method === 'PUT') sent.push(JSON.parse(request.body))
    const body = path.endsWith('/people') ? { landlords: [landlord], managers: [] }
      : { id: 3, name: 'Hill View', address: '8 Hill Road', area: 'Peradeniya', district: null, landlord, managers: [], units: [] }
    return { ok: true, status: 200, json: async () => body }
  })
  const router = createMemoryRouter([{ path: '/edit/:id', element: <PropertyFormPage /> }, { path: '/landlord/properties/:id', element: <p>Saved page</p> }], { initialEntries: ['/edit/3'] })
  render(
    <AuthContext value={{ user: { role: 'COMPANY_ADMIN' } }}>
      <ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>
    </AuthContext>,
  )

  fireEvent.click(await screen.findByText('Save changes'))
  expect(screen.getAllByText('Choose the district').length).toBe(2)
  expect(sent).toEqual([])

  fireEvent.change(screen.getByLabelText('District'), { target: { value: 'KANDY' } })
  expect([...document.querySelectorAll('#areas option')].map((o) => o.value)).toContain('Peradeniya')
  fireEvent.click(screen.getByText('Save changes'))
  expect(await screen.findByText('Saved page')).toBeTruthy()
  expect(sent[0]).toMatchObject({ district: 'KANDY', area: 'Peradeniya', landlordId: 4 })
})
