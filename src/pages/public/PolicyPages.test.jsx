import { render, screen } from '@testing-library/react'
import { matchRoutes, MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import Footer from '../../components/navigation/Footer'
import { router } from '../../router'
import PrivacyPage from './PrivacyPage'
import TermsPage from './TermsPage'

test('every link in the footer opens a real page', () => {
  render(<MemoryRouter><Footer /></MemoryRouter>)
  const links = screen.getAllByRole('link').map((a) => new URL(a.href)).filter((url) => url.protocol.startsWith('http')).map((url) => url.pathname)
  expect(links).toContain('/privacy')
  expect(links).toContain('/terms')
  const missing = links.filter((path) => matchRoutes(router.routes, path).at(-1).route.path === '*')
  expect(missing).toEqual([])
})

test('the footer has a real phone number and email', () => {
  render(<MemoryRouter><Footer /></MemoryRouter>)
  expect(screen.getByRole('link', { name: '+94 74 086 2346' }).getAttribute('href')).toBe('tel:+94740862346')
  expect(screen.getByRole('link', { name: 'lakmalamanda@gmail.com' }).getAttribute('href')).toBe('mailto:lakmalamanda@gmail.com')
  expect(screen.queryByText(/\[YOUR/)).toBeNull()
})

test.each([['Privacy policy', PrivacyPage], ['Terms of use', TermsPage]])('%s has one main title and its date', (title, Page) => {
  render(<Page />)
  expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([title])
  expect(screen.getByText('Last updated 28 December 2026')).toBeTruthy()
})
