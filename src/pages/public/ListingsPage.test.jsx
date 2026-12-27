import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, test } from 'vitest'
import { formatRupees } from '../../utils/money'
import ListingsPage from './ListingsPage'

function open(path = '/') {
  const router = createMemoryRouter([{ path: '/', element: <ListingsPage /> }], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

test('shows every sample listing with its rent', () => {
  open()
  expect(screen.getByText('6 places.')).toBeTruthy()
  expect(screen.getByText('Rs. 140,000')).toBeTruthy()
})

test('filters come from the address and combine', () => {
  open('/?type=ANNEXE&area=Malabe')
  expect(screen.getByText('1 place.')).toBeTruthy()
  expect(screen.getByLabelText('Area').value).toBe('Malabe')
})

test('choosing a type updates the count and the address', () => {
  const router = open()
  fireEvent.click(within(screen.getByRole('group', { name: 'Property type' })).getByText('Annexes'))
  expect(screen.getByText('2 places.')).toBeTruthy()
  expect(router.state.location.search).toBe('?type=ANNEXE')
})

test('no matches shows a way to clear the filters', () => {
  open('/?type=HOUSE&maxRent=25000')
  fireEvent.click(screen.getByText('Clear the filters'))
  expect(screen.getByText('6 places.')).toBeTruthy()
})

test('an unknown filter value is ignored', () => {
  open('/?type=CASTLE')
  expect(screen.getByText('6 places.')).toBeTruthy()
})

test('rupees show cents only when needed', () => {
  expect(formatRupees(50000)).toBe('Rs. 50,000')
  expect(formatRupees(7200.5)).toBe('Rs. 7,200.50')
})
