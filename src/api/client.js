/** An error from the backend, in the format of spec section 9. */
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

/** Sent when the session has ended, so AuthProvider can go back to the login page. */
export const SESSION_ENDED = 'rentnest:session-ended'

const readCsrfToken = () => document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1]

async function csrfToken() {
  // The backend sets the cookie on any answer.
  if (!readCsrfToken()) await fetch('/api/public/health')
  return decodeURIComponent(readCsrfToken() ?? '')
}

async function request(method, path, { body, signal } = {}) {
  const isFile = body instanceof FormData
  const headers = {}
  let response
  try {
    if (method !== 'GET') headers['X-XSRF-TOKEN'] = await csrfToken()
    if (body !== undefined && !isFile) headers['Content-Type'] = 'application/json'
    response = await fetch(path, { method, headers, signal, body: body === undefined || isFile ? body : JSON.stringify(body) })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, 'RentNest cannot be reached. Check your connection and try again')
  }

  const data = await response.json().catch(() => null)
  if (response.ok) return data
  if (response.status === 401 && !path.startsWith('/api/auth/')) window.dispatchEvent(new Event(SESSION_ENDED))
  throw new ApiError(response.status, data?.message ?? 'Something went wrong. Please try again', data?.fields)
}

export const apiGet = (path, options) => request('GET', path, options)
export const apiPost = (path, body) => request('POST', path, { body })
export const apiPut = (path, body) => request('PUT', path, { body })
export const apiDelete = (path) => request('DELETE', path)

/** Sends a form. The file can be left out, and `fields` adds text values. */
export function apiUpload(path, file, fields = {}) {
  const body = new FormData()
  if (file) body.append('file', file, file.name ?? 'photo.jpg')
  for (const [name, value] of Object.entries(fields)) body.append(name, value)
  return request('POST', path, { body })
}
