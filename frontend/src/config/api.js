/**
 * Central API client.
 *
 * Every screen goes through here so that the auth header, the error
 * shape and the 401 redirect are handled in exactly one place. Pages
 * previously called fetch() directly, which is why a logged-out session
 * silently produced blank tables instead of a sign-in prompt.
 */

const RAW_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export const API_BASE_URL = `${RAW_BASE.replace(/\/$/, '')}/api`

const TOKEN_KEY = 'aas_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export class ApiError extends Error {
  constructor(message, { status, fields, code } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields || null
    this.code = code || null
  }

  /** First message for a named field, for inline form errors. */
  field(name) {
    const list = this.fields?.[name]
    if (!list) return null
    return Array.isArray(list) ? list[0] : String(list)
  }
}

let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

function buildQuery(params) {
  if (!params) return ''

  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.append(key, value)
  })

  const query = search.toString()

  return query ? `?${query}` : ''
}

function authHeaders() {
  const token = getToken()

  return token ? { Authorization: `Token ${token}` } : {}
}

async function parseBody(response) {
  const text = await response.text()

  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function toApiError(message, response, body) {
  return new ApiError(message, {
    status: response.status,
    fields: body && typeof body === 'object' ? body.fields : null,
    code: body && typeof body === 'object' ? body.code : null,
  })
}

async function request(path, { method = 'GET', body, params, raw = false } = {}) {
  const url = `${API_BASE_URL}${path}${buildQuery(params)}`

  const options = {
    method,
    headers: {
      Accept: 'application/json',
      ...authHeaders(),
    },
  }

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response

  try {
    response = await fetch(url, options)
  } catch {
    throw new ApiError(
      'Could not reach the AAS server. Check that the backend is running.',
      { status: 0 },
    )
  }

  if (response.status === 401) {
    setToken(null)
    onUnauthorized?.()
  }

  if (raw) {
    if (!response.ok) {
      const body = await parseBody(response)
      throw toApiError('Download failed.', response, body)
    }
    return response
  }

  const payload = await parseBody(response)

  if (!response.ok) {
    const message =
      (payload && typeof payload === 'object' && payload.error) ||
      (typeof payload === 'string' ? payload : null) ||
      `Request failed with status ${response.status}.`

    throw toApiError(message, response, payload)
  }

  return payload
}

/** Unwrap DRF's paginated envelope, returning a plain array. */
function unwrap(payload) {
  if (Array.isArray(payload)) return payload
  if (payload && Array.isArray(payload.results)) return payload.results
  return []
}

export const api = {
  auth: {
    login: (username, password) =>
      request('/auth/login/', {
        method: 'POST',
        body: { username, password },
      }),

    logout: () => request('/auth/logout/', { method: 'POST' }),

    me: () => request('/auth/me/'),

    changePassword: (currentPassword, newPassword) =>
      request('/auth/password/', {
        method: 'POST',
        body: {
          current_password: currentPassword,
          new_password: newPassword,
        },
      }),

    roleAudit: (params) =>
      request('/auth/role-audit/', { params }).then(unwrap),
  },

  system: {
    config: () => request('/system/config/'),

    updateConfig: (body) =>
      request('/system/config/', { method: 'PATCH', body }),

    permissions: () => request('/system/permissions/'),

    setPermission: (role, capability, granted) =>
      request('/system/permissions/', {
        method: 'PATCH',
        body: { role, capability, granted },
      }),
  },

  users: {
    list: () => request('/users/').then(unwrap),

    create: (body) => request('/users/', { method: 'POST', body }),

    setRole: (id, role) =>
      request(`/users/${id}/role/`, { method: 'PATCH', body: { role } }),

    activate: (id) => request(`/users/${id}/activate/`, { method: 'POST' }),

    deactivate: (id) =>
      request(`/users/${id}/deactivate/`, { method: 'POST' }),

    linkStaff: (id, staffId) =>
      request(`/users/${id}/link-staff/`, {
        method: 'POST',
        body: { staff_id: staffId },
      }),
  },

  staff: {
    list: (params) => request('/staff/', { params }).then(unwrap),

    get: (id) => request(`/staff/${id}/`),

    create: (body) => request('/staff/', { method: 'POST', body }),

    update: (id, body) => request(`/staff/${id}/`, { method: 'PATCH', body }),

    activate: (id) => request(`/staff/${id}/activate/`, { method: 'POST' }),

    deactivate: (id) => request(`/staff/${id}/deactivate/`, { method: 'POST' }),

    departments: () => request('/staff/departments/'),

    fingerprints: (id) => request(`/staff/${id}/fingerprints/`),

    enrollFingerprint: (id, body) =>
      request(`/staff/${id}/fingerprints/`, { method: 'POST', body }),

    revokeFingerprint: (id, templateId) =>
      request(`/staff/${id}/fingerprints/${templateId}/`, { method: 'DELETE' }),
  },

  terminals: {
    list: (params) => request('/terminals/', { params }).then(unwrap),

    get: (id) => request(`/terminals/${id}/`),

    create: (body) => request('/terminals/', { method: 'POST', body }),

    update: (id, body) => request(`/terminals/${id}/`, { method: 'PATCH', body }),

    activate: (id) => request(`/terminals/${id}/activate/`, { method: 'POST' }),

    deactivate: (id) => request(`/terminals/${id}/deactivate/`, { method: 'POST' }),

    discover: (body = {}) =>
      request('/terminals/discover/', { method: 'POST', body }),

    reportDiscovery: (body) =>
      request('/terminals/discovered/', { method: 'POST', body }),

    events: (params) => request('/terminal-events/', { params }).then(unwrap),
  },

  attendance: {
    list: (params) => request('/attendance/', { params }).then(unwrap),

    checkIn: (body) =>
      request('/attendance/check-in/', { method: 'POST', body }),

    checkOut: (id, body) =>
      request(`/attendance/${id}/check-out/`, { method: 'POST', body }),

    rules: () => request('/attendance/rules/'),

    /** Self-service record for the signed-in staff account. */
    self: () => request('/attendance/self/'),

    selfAction: (body) =>
      request('/attendance/self/', { method: 'POST', body }),
  },

  dashboard: (params) => request('/dashboard/', { params }),

  reports: (params) => request('/reports/', { params }),

  audit: (params) => request('/audit/', { params }).then(unwrap),
}

export async function downloadReportCsv(params) {
  const response = await request('/reports/export.csv', { params, raw: true })
  const blob = await response.blob()

  const disposition = response.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/)

  const filename = match ? match[1] : 'aas-attendance.csv'

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)

  return filename
}
