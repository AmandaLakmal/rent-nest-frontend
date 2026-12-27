import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { ToastContext } from '../../context/toast-context'
import ShareBillPage from './ShareBillPage'

afterEach(() => vi.unstubAllGlobals())

test('shows the parts from the backend before anything is saved', async () => {
  const sent = []
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, request) => {
    if (request?.method === 'POST') sent.push([path, JSON.parse(request.body)])
    const body = path.startsWith('/api/properties') ? { items: [{ id: 3, name: 'Lake House' }] }
      : path.includes('/options') ? [{ leaseId: 1, tenantName: 'Kamala Silva', unitName: 'Annexe A', occupants: 3 }, { leaseId: 2, tenantName: 'Ruwan Dias', unitName: 'Annexe B', occupants: 1 }]
        : path.endsWith('/preview') ? [{ leaseId: 1, tenantName: 'Kamala Silva', unitName: 'Annexe A', amount: 12000 }] : { id: 9 }
    return { ok: true, status: 200, json: async () => body }
  })
  const router = createMemoryRouter([{ path: '/new', element: <ShareBillPage /> }, { path: '/landlord/utilities', element: <p>List</p> }], { initialEntries: ['/new'] })
  render(<ToastContext value={() => {}}><RouterProvider router={router} /></ToastContext>)

  fireEvent.click(await screen.findByLabelText(/Ruwan Dias/))
  fireEvent.change(screen.getByLabelText('Amount of the whole bill'), { target: { value: '12,000' } })
  fireEvent.click(screen.getByText('Check the parts'))
  expect(await screen.findByText('Share the bill')).toBeTruthy()
  expect(sent.map(([path]) => path)).toEqual(['/api/utility-bills/preview'])
  expect(sent[0][1].shares).toEqual([{ leaseId: 1, percentage: null }])

  fireEvent.click(screen.getByText('Share the bill'))
  expect(await screen.findByText('List')).toBeTruthy()
  expect(sent[1]).toEqual(['/api/utility-bills', sent[0][1]])
})
