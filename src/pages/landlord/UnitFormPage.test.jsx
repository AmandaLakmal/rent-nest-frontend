import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/auth-context'
import { ToastContext } from '../../context/toast-context'
import UnitFormPage from './UnitFormPage'

afterEach(() => vi.unstubAllGlobals())

test('the features of a unit are shown and saved', async () => {
  const sent = []
  document.cookie = 'XSRF-TOKEN=test'
  const unit = { id: 7, propertyId: 3, name: 'Annexe A', type: 'ANNEXE', bedrooms: 1, bathrooms: 1, floorArea: null, features: ['PARKING', 'HOT_WATER'], monthlyRent: 45000, status: 'AVAILABLE', listingTitle: null, description: null, photos: [] }
  vi.stubGlobal('fetch', async (path, request) => {
    if (request?.method === 'PUT') sent.push(JSON.parse(request.body))
    return { ok: true, status: 200, json: async () => unit }
  })
  const router = createMemoryRouter([{ path: '/units/:unitId', element: <UnitFormPage /> }, { path: '/landlord/properties/:id', element: <p>Saved page</p> }], { initialEntries: ['/units/7'] })
  render(
    <AuthContext value={{ user: { role: 'COMPANY_ADMIN' } }}>
      <ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>
    </AuthContext>,
  )

  expect((await screen.findByLabelText('Parking')).checked).toBe(true)
  fireEvent.click(screen.getByLabelText('Parking'))
  fireEvent.click(screen.getByLabelText('Furnished'))
  fireEvent.click(screen.getByText('Save changes'))
  expect(await screen.findByText('Saved page')).toBeTruthy()
  expect(sent[0].features).toEqual(['FURNISHED', 'HOT_WATER'])
})
