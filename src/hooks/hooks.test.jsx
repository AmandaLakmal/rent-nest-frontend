import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { ApiError } from '../api/client'
import TextField from '../components/form/TextField'
import { useApi } from './useApi'
import { useForm } from './useForm'

afterEach(() => vi.unstubAllGlobals())

const answer = (body, status = 200) => ({ ok: status < 400, status, json: async () => body })

test('useApi ignores a slow answer for an old address', async () => {
  const waiting = {}
  vi.stubGlobal('fetch', (path) => new Promise((resolve) => { waiting[path] = resolve }))
  const { result, rerender } = renderHook(({ path }) => useApi(path), { initialProps: { path: '/old' } })
  rerender({ path: '/new' })
  await act(async () => waiting['/new'](answer('new data')))
  await act(async () => waiting['/old'](answer('old data')))
  expect(result.current.data).toBe('new data')
  expect(result.current.loading).toBe(false)
})

test('useApi keeps old data while it loads again, and reports errors', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(answer('first')).mockResolvedValueOnce(answer({ message: 'No' }, 500))
  vi.stubGlobal('fetch', fetch)
  const { result } = renderHook(() => useApi('/x'))
  await waitFor(() => expect(result.current.data).toBe('first'))
  act(() => result.current.refetch())
  expect(result.current).toMatchObject({ data: 'first', loading: true })
  await waitFor(() => expect(result.current.error?.message).toBe('No'))
})

function Form({ save }) {
  const form = useForm({ name: '' }, { name: (v) => (v ? undefined : 'Enter a name') })
  return (
    <form onSubmit={form.handleSubmit(save)}>
      <TextField label="Name" {...form.field('name')} />
      <p>{form.formError}</p>
      <button>Save</button>
    </form>
  )
}

test('useForm shows its own errors, then errors from the backend, on the field', async () => {
  const save = vi.fn().mockRejectedValue(new ApiError(400, 'Please check the form', { name: 'Name is taken' }))
  render(<Form save={save} />)
  fireEvent.click(screen.getByText('Save'))
  expect(screen.getByText('Enter a name')).toBeTruthy()
  expect(save).not.toHaveBeenCalled()

  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Nimal' } })
  fireEvent.click(screen.getByText('Save'))
  await screen.findByText('Name is taken')
  expect(document.activeElement).toBe(screen.getByLabelText('Name'))
})

test('useForm saves once when the button is clicked twice', async () => {
  let finish
  const save = vi.fn(() => new Promise((resolve) => { finish = resolve }))
  render(<Form save={save} />)
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Nimal' } })
  fireEvent.click(screen.getByText('Save'))
  fireEvent.click(screen.getByText('Save'))
  expect(save).toHaveBeenCalledTimes(1)
  await act(async () => finish())
})
