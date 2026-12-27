import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import RentThisMonth, { LateWarnings } from '../portal/RentThisMonth'
import ReportsPage from './ReportsPage'

let asked, answer
const report = {
  from: '2026-07-01', to: '2026-12-27', income: 253000, repairCosts: 7200.5, unpaid: 38000, late: 0, units: 8, emptyUnits: 2,
  months: [{ month: '2026-11-01', income: 153000 }, { month: '2026-12-01', income: 100000 }],
  properties: [{ id: 1, name: 'Lake House', income: 253000, repairCosts: 7200.5, unpaid: 38000, units: 8, emptyUnits: 2 }],
}

beforeEach(() => {
  asked = []
  answer = { ok: true, status: 200, json: async () => report }
  vi.stubGlobal('fetch', async (path) => {
    if (path.startsWith('/api/properties')) return { ok: true, status: 200, json: async () => ({ items: [] }) }
    asked.push(path)
    return answer
  })
})
afterEach(() => vi.unstubAllGlobals())

const show = (element, path = '/') => render(<RouterProvider router={createMemoryRouter([{ path: '/', element }], { initialEntries: [path] })} />)

test('shows the money and the same numbers as a table', async () => {
  show(<ReportsPage />)
  expect((await screen.findAllByText(/^Rs\.\s253,000$/)).length).toBe(2)
  expect(screen.getAllByText(/^Rs\.\s7,200\.50$/)).toHaveLength(2)
  expect(screen.getByRole('rowheader', { name: 'November 2026', hidden: true })).toBeTruthy()
})

test('shows a problem with the dates beside the field', async () => {
  answer = { ok: false, status: 400, json: async () => ({ message: 'Check the form', fields: { to: 'Choose a last day that is not before the first day' } }) }
  show(<ReportsPage />, '/?period=own&from=2026-12-05&to=2026-12-01')
  expect(await screen.findByText('Choose a last day that is not before the first day')).toBeTruthy()
  expect(asked[0]).toContain('from=2026-12-05&to=2026-12-01')
  fireEvent.click(screen.getByText('Last month'))
  await vi.waitFor(() => expect(asked).toHaveLength(2))
})

test('the home page says who pays later each month', () => {
  show(<LateWarnings warnings={[{ leaseId: 3, tenantName: 'Kamala Silva', unitName: 'Annexe A', propertyName: 'Lake House', daysLate: [-1, 0, 4] }]} />)
  expect(screen.getByText('Last three bills: 1 day early, then on time, then 4 days late')).toBeTruthy()
})

test('the home page says when everyone has paid', () => {
  show(<RentThisMonth report={{ month: '2026-12-01', billed: 50000, paid: 50000, waiting: 0, toCome: 0, late: 0, bills: 1, openBills: 0, open: [] }} />)
  expect(screen.getByText('Everyone has paid for December 2026.')).toBeTruthy()
})
