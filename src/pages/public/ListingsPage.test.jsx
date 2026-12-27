import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import MoneyField from '../../components/form/MoneyField'
import { formatRupees } from '../../utils/money'
import { unitFacts } from '../../utils/units'
import ListingPage from './ListingPage'
import ListingsPage from './ListingsPage'

const annexe = { id: 7, title: 'Quiet annexe', type: 'ANNEXE', area: 'Malabe', bedrooms: 1, bathrooms: 1, floorArea: null, monthlyRent: 38000, companyName: 'Perera Homes', photos: [] }
const pageOf = (items) => ({ items, page: 0, size: 12, totalItems: items.length, totalPages: 1 })
let requests

beforeEach(() => {
  requests = []
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, options) => {
    requests.push({ path, ...options })
    const body = path.endsWith('/areas') ? ['Malabe', 'Nugegoda']
      : path.endsWith('/7') ? annexe
      : path.includes('type=SHOP') ? pageOf([]) : pageOf([annexe])
    return { ok: true, status: 200, json: async () => body }
  })
})
afterEach(() => vi.unstubAllGlobals())

function open(path = '/') {
  const router = createMemoryRouter([{ path: '/', element: <ListingsPage /> }, { path: '/listings/:id', element: <ListingPage /> }], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

test('shows listings from the backend', async () => {
  open()
  expect(await screen.findByText('Rs. 38,000')).toBeTruthy()
  expect(screen.getByText('1 place')).toBeTruthy()
  expect(screen.getByText('Malabe · 1 bed · 1 bath')).toBeTruthy()
})

test('filters in the address are sent to the backend, and unknown ones are not', async () => {
  open('/?type=CASTLE&area=Malabe&maxRent=50000')
  await screen.findByText('Quiet annexe')
  expect(requests.some((r) => r.path === '/api/public/listings?area=Malabe&maxRent=50000')).toBe(true)
})

test('no matches shows a way to clear the filters', async () => {
  const router = open()
  await screen.findByText('Quiet annexe')
  fireEvent.click(within(screen.getByRole('group', { name: 'Property type' })).getByText('Shops'))
  fireEvent.click(await screen.findByText('Clear the filters'))
  await screen.findByText('Quiet annexe')
  expect(router.state.location.search).toBe('')
})

test('an enquiry needs a phone or an email', async () => {
  open('/listings/7')
  fireEvent.change(await screen.findByLabelText('Your name'), { target: { value: 'Ruwan' } })
  fireEvent.click(screen.getByText('Send enquiry'))
  expect(screen.getByText(/Enter a phone number or an email/)).toBeTruthy()
  expect(requests.some((r) => r.method === 'POST')).toBe(false)

  fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '077 123 4567' } })
  fireEvent.click(screen.getByText('Send enquiry'))
  expect(await screen.findByText('Enquiry sent')).toBeTruthy()
  expect(JSON.parse(requests.find((r) => r.method === 'POST').body)).toMatchObject({ name: 'Ruwan', phone: '077 123 4567' })
})

test('money and unit facts read naturally', () => {
  expect(formatRupees(50000)).toBe('Rs.\u00a050,000')
  expect(formatRupees('7200.50')).toBe('Rs.\u00a07,200.50')
  expect(unitFacts({ type: 'ROOM', bedrooms: 1, bathrooms: 0 })).toEqual(['1 bed', 'shared bath'])
  expect(unitFacts({ type: 'SHOP', bedrooms: 0, bathrooms: 1, floorArea: 1450 })).toEqual(['1 washroom', '1,450 sq ft'])
})

test('MoneyField shows commas but keeps a plain number', () => {
  const change = vi.fn()
  render(<MoneyField label="Rent" value="45000.5" onChange={change} />)
  const input = screen.getByLabelText('Rent')
  expect(input.value).toBe('45,000.5')
  fireEvent.change(input, { target: { value: '1,250,000' } })
  expect(change).toHaveBeenLastCalledWith('1250000')
  fireEvent.change(input, { target: { value: '12abc' } })
  expect(change).toHaveBeenCalledTimes(1)
})
