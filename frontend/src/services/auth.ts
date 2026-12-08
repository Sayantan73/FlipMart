export type AuthUser = {
  id?: string | number
  name?: string
  email: string
  role?: 'customer' | 'vendor' | 'admin'
}

type AuthResponse = {
  user: AuthUser
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

function getErrorMessage(payload: unknown, status: number) {
  if (typeof payload === 'object' && payload !== null) {
    const body = payload as { message?: unknown; error?: unknown }
    if (typeof body.message === 'string') return body.message
    if (typeof body.error === 'string') return body.error
  }
  return `Request failed with status ${status}.`
}

async function getResponseError(response: Response) {
  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    // Non-JSON error bodies still report the HTTP status below.
  }
  return new Error(getErrorMessage(payload, response.status))
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!response.ok) {
    throw await getResponseError(response)
  }

  return response
}

async function readUser(response: Response): Promise<AuthUser> {
  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error('The authentication API returned a non-JSON response. Check VITE_API_BASE_URL and the backend route.')
  }
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('user' in payload) ||
    typeof payload.user !== 'object' ||
    payload.user === null ||
    !('email' in payload.user) ||
    typeof payload.user.email !== 'string'
  ) {
    throw new Error('The authentication API returned an invalid user response.')
  }

  const user = payload.user as AuthResponse['user']
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export async function login(email: string, password: string) {
  const response = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return readUser(response)
}

export async function signup(name: string, email: string, password: string) {
  const response = await request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  return readUser(response)
}

export async function signupVendor(name: string, email: string, password: string) {
  const response = await request('/auth/vendor/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  return readUser(response)
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(`${apiBaseUrl}/auth/me`, { credentials: 'include' })
  if (response.status === 401) return null
  if (!response.ok) {
    throw await getResponseError(response)
  }
  return readUser(response)
}

export async function logout() {
  await request('/auth/logout', { method: 'POST' })
}
