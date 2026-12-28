import { afterEach, expect, test, vi } from 'vitest'
import { companyInAddress, mainUrl, otherAddress } from './address'
import { lastMonths, previousMonth } from './dates'

afterEach(() => vi.unstubAllEnvs())

test('without a main domain there are no company addresses', () => {
  vi.stubEnv('VITE_APP_DOMAIN', '')
  expect(companyInAddress('abc.rentnest.lk')).toBeNull()
  expect(otherAddress({ subdomain: 'abc' }, '/landlord')).toBeNull()
})

test('a user is sent to the address of their own company', () => {
  vi.stubEnv('VITE_APP_DOMAIN', 'rentnest.lk')
  expect(companyInAddress('abc.rentnest.lk')).toBe('abc')
  expect(companyInAddress('listings.rentnest.lk')).toBeNull()
  expect(companyInAddress('rentnest.lk')).toBeNull()
  expect(companyInAddress('abc-rentnest.lk')).toBeNull()
  expect(new URL(otherAddress({ subdomain: 'abc' }, '/landlord/leases?page=2')).hostname).toBe('abc.rentnest.lk')
  // The system owner belongs to no company. The tests run on localhost, which is not a company address.
  expect(otherAddress({ subdomain: 'admin' }, '/owner')).toBeNull()
  expect(new URL(mainUrl('/signup')).hostname).toBe('listings.rentnest.lk')
})

test('report periods start on the first day of a month', () => {
  expect(lastMonths(1, '2026-12-27')).toEqual({ from: '2026-12-01', to: '2026-12-27' })
  expect(lastMonths(6, '2026-03-31')).toEqual({ from: '2025-10-01', to: '2026-03-31' })
  expect(previousMonth('2026-03-31')).toEqual({ from: '2026-02-01', to: '2026-02-28' })
})
