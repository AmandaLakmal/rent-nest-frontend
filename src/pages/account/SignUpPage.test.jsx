import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/auth-context'
import SignUpPage from './SignUpPage'

let sent, refused
const person = { fullName: 'Nimal Perera', email: 'nimal@example.com', password: 'long password' }

beforeEach(() => {
  sent = []
  refused = null
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, request) => {
    sent.push([path, JSON.parse(request.body)])
    if (refused) return { ok: false, status: 400, json: async () => ({ status: 400, message: 'Please check the form', fields: refused }) }
    return { ok: true, status: 201, json: async () => ({ fullName: 'Nimal Perera', role: 'COMPANY_ADMIN' }) }
  })
  const router = createMemoryRouter([{ path: '/signup', element: <SignUpPage /> }, { path: '*', element: <p>Signed up</p> }], { initialEntries: ['/signup'] })
  render(<AuthContext value={{ setUser: () => {} }}><RouterProvider router={router} /></AuthContext>)
})
afterEach(() => vi.unstubAllGlobals())

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const fillPerson = () => {
  type('Your name', person.fullName)
  type('Email', person.email)
  type('Password', person.password)
}
const save = () => fireEvent.click(screen.getByText('Create account'))

test('a person who works alone gives only a name, email and password', async () => {
  expect(screen.queryByLabelText('Company name')).toBeNull()
  expect(screen.queryByLabelText('Web address')).toBeNull()
  fillPerson()
  save()
  await waitFor(() => expect(sent).toEqual([['/api/public/companies', person]]))
})

test('a company also needs a name and a web address', async () => {
  fireEvent.click(screen.getByText('We are a company'))
  fillPerson()
  save()
  expect(await screen.findByText('Enter your company name')).toBeTruthy()
  expect(sent).toEqual([])
  type('Company name', 'Lanka Homes')
  save()
  await waitFor(() => expect(sent).toEqual([['/api/public/companies', { companyName: 'Lanka Homes', subdomain: 'lanka-homes', ...person }]]))
})

test('an answer about a field that is not on the page is still shown', async () => {
  refused = { companyName: 'Enter your company name' }
  fillPerson()
  save()
  expect(await screen.findByText('Enter your company name')).toBeTruthy()
})
