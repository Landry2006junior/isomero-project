import { useCallback, useMemo, useState } from 'react'
import { createApiClient } from '../services/api'

export const useLibraryData = (token) => {
  const api = useMemo(() => createApiClient(token), [token])
  const [user, setUser] = useState(null)
  const [books, setBooks] = useState([])
  const [transactions, setTransactions] = useState([])
  const [holds, setHolds] = useState([])
  const [authors, setAuthors] = useState([])
  const [analytics, setAnalytics] = useState({ topGenres: [], topTypes: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadAll = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const profile = await api.profile()
      const [booksData, transactionsData, holdsData, authorsData] = await Promise.all([
        api.books(),
        api.transactions(),
        api.holds(),
        api.request('/authors'),
      ])
      setBooks(booksData)
      setTransactions(transactionsData)
      setHolds(holdsData)
      setAuthors(authorsData)
      setUser(profile)

      if (profile?.role === 'admin') {
        const analyticsData = await api.analyticsLikes()
        setAnalytics(analyticsData)
      } else {
        setAnalytics({ topGenres: [], topTypes: [] })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [api, token])

  return {
    api,
    user,
    books,
    transactions,
    holds,
    authors,
    analytics,
    loading,
    error,
    setError,
    setUser,
    setBooks,
    setTransactions,
    setHolds,
    loadAll,
  }
}
