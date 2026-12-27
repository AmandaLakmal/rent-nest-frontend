import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import AskLease from './AskLease'

let sent, answer
beforeEach(() => {
  sent = []
  document.cookie = 'XSRF-TOKEN=test'
  vi.stubGlobal('fetch', async (path, { body }) => {
    sent.push(JSON.parse(body))
    return answer
  })
  render(<AskLease leaseId={5} />)
})
afterEach(() => vi.unstubAllGlobals())

const ask = () => {
  fireEvent.click(screen.getByText('What happens if I pay late?'))
  fireEvent.click(screen.getByText('Ask'))
}

test('an answer always shows the words of the lease', async () => {
  answer = { ok: true, status: 200, json: async () => ({ answered: true, answer: 'You pay Rs. 1,000 more.', quote: 'A late fee of Rs. 1,000 is added.', source: 'Clause 3' }) }
  ask()
  expect(await screen.findByText('A late fee of Rs. 1,000 is added.')).toBeTruthy()
  expect(screen.getByText('Your lease says, in Clause 3')).toBeTruthy()
  expect(sent).toEqual([{ leaseId: 5, question: 'What happens if I pay late?' }])
})

test('says when the helper is not available', async () => {
  answer = { ok: false, status: 503, json: async () => ({ message: 'The AI helper is not available now. Please try again later' }) }
  ask()
  expect(await screen.findByText('The AI helper is not available now. Please try again later')).toBeTruthy()
})
