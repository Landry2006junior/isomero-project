const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const createApiClient = (token) => {
  const baseHeaders = token ? { Authorization: `Bearer ${token}` } : {}

  const request = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...baseHeaders,
        ...(options.headers || {}),
      },
    })

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}))
      throw new Error(payload.message || 'Request failed')
    }

    return response.json()
  }

  return {
    request,
    login: (payload) => request('/users/login', { method: 'POST', body: JSON.stringify(payload) }),
    register: (payload) => request('/users/register', { method: 'POST', body: JSON.stringify(payload) }),
    profile: () => request('/users/profile'),
    books: () => request('/books'),
    transactions: () => request('/transactions?mine=true'),
    holds: () => request('/holds'),
    borrow: (bookId) => request('/transactions/borrow', { method: 'POST', body: JSON.stringify({ bookId }) }),
    returnBook: (transactionId, amountPaid) =>
      request('/transactions/return', {
        method: 'POST',
        body: JSON.stringify({ transactionId, amountPaid }),
      }),
    renew: (transactionId) =>
      request('/transactions/renew', { method: 'POST', body: JSON.stringify({ transactionId }) }),
    placeHold: (bookId) => request('/holds', { method: 'POST', body: JSON.stringify({ bookId }) }),
    cancelHold: (holdId) => request(`/holds/${holdId}/cancel`, { method: 'PATCH' }),
    pickupHold: (holdId) => request(`/holds/${holdId}/pickup`, { method: 'POST' }),
    markLost: (bookId) => request(`/books/${bookId}/mark-lost`, { method: 'PATCH' }),
    markDamaged: (bookId, conditionNotes = 'Marked from UI') =>
      request(`/books/${bookId}/mark-damaged`, {
        method: 'PATCH',
        body: JSON.stringify({ conditionNotes }),
      }),
    likeBook: (bookId) => request(`/books/${bookId}/like`, { method: 'POST' }),
    unlikeBook: (bookId) => request(`/books/${bookId}/unlike`, { method: 'POST' }),
    analyticsLikes: () => request('/analytics/likes'),
    importSearch: (query) => request(`/import/search?q=${encodeURIComponent(query)}`),
    importBooks: (books) => request('/import/books', { method: 'POST', body: JSON.stringify({ books }) }),
  }
}
