import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { DISTRICT_OPTIONS } from '../../utils/districts'
import ComboField from './ComboField'

const chosen = vi.fn()
function Field() {
  const [value, setValue] = useState('')
  return <ComboField label="District" name="district" error="Choose the district" options={DISTRICT_OPTIONS} value={value} onChange={(v) => { chosen(v); setValue(v) }} />
}
const input = () => screen.getByLabelText('District')
const type = (value) => {
  fireEvent.focus(input())
  fireEvent.change(input(), { target: { value } })
}
const shown = async () => (await screen.findAllByRole('option')).map((o) => o.textContent)

beforeEach(() => {
  chosen.mockClear()
  render(<Field />)
})

test('typing suggests the matches, and Enter chooses the first one', async () => {
  type('ka')
  expect(await shown()).toEqual(['Kalutara', 'Kandy'])
  fireEvent.keyDown(input(), { key: 'Enter' })
  expect(chosen).toHaveBeenLastCalledWith('KALUTARA')
  expect(input().value).toBe('Kalutara')
})

test('a later word is found too', async () => {
  type('eli')
  expect(await shown()).toEqual(['Nuwara Eliya'])
})

test('leaving the field chooses the only match, but never guesses between two', () => {
  type('ma')
  fireEvent.blur(input())
  expect(chosen).not.toHaveBeenCalled()
  type('kalu')
  fireEvent.blur(input())
  expect(chosen).toHaveBeenLastCalledWith('KALUTARA')
})

test('a place that is not a district is refused, and the error is connected to the field', async () => {
  type('London')
  expect(await screen.findByText('Nothing matches. Check the spelling.')).toBeTruthy()
  fireEvent.blur(input())
  expect(chosen).not.toHaveBeenCalled()
  expect(input().getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(input().getAttribute('aria-describedby')).textContent).toBe('Choose the district')
  expect(input().name).toBe('district')
})
