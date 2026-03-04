import { useEffect, useState } from 'react'
import './App.css'
import { useLibraryData } from './hooks/useLibraryData'
import ErrorBanner from './components/ErrorBanner'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import TopNav from './components/TopNav'
import AdminDashboard from './pages/AdminDashboard'
import UserDashboard from './pages/UserDashboard'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [loginForm, setLoginForm] = useState({ Email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    FirstName: '',
    LastName: '',
    Email: '',
    password: '',
  })
  const [authMode, setAuthMode] = useState('login')
  const {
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
    loadAll,
  } = useLibraryData(token)

  useEffect(() => {
    if (token) {
      loadAll()
    }
  }, [token, loadAll])

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const data = await api.login(loginForm)
      setToken(data.token)
      localStorage.setItem('token', data.token)
      setUser(data.user)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await api.register(registerForm)
      setAuthMode('login')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleLogout = () => {
    setToken('')
    setUser(null)
    localStorage.removeItem('token')
  }

  const withRefresh = (action) => async (...args) => {
    setError('')
    try {
      await action(...args)
      await loadAll()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!token) {
    if (authMode === 'register') {
      return (
        <RegisterForm
          form={registerForm}
          onChange={setRegisterForm}
          onSubmit={handleRegister}
          error={error}
          onSwitchToLogin={() => setAuthMode('login')}
        />
      )
    }

    return (
      <LoginForm
        form={loginForm}
        onChange={setLoginForm}
        onSubmit={handleLogin}
        error={error}
        onSwitchToRegister={() => setAuthMode('register')}
      />
    )
  }

  const dashboardProps = {
    user,
    books,
    transactions,
    holds,
    analytics,
    loading,
    onRefresh: loadAll,
    onLogout: handleLogout,
    onBorrow: withRefresh(api.borrow),
    onHold: withRefresh(api.placeHold),
    onToggleLike: withRefresh(async (book) => {
      const alreadyLiked = (book.likedBy || []).some((id) => id.toString() === user?._id)
      if (alreadyLiked) {
        await api.unlikeBook(book._id)
      } else {
        await api.likeBook(book._id)
      }
    }),
    onImportSearch: async (query) => api.importSearch(query),
    onImportBooks: withRefresh(async (booksToImport) => {
      await api.importBooks(booksToImport)
    }),
    onRenew: withRefresh(api.renew),
    onReturn: withRefresh((transactionId) => api.returnBook(transactionId)),
    onCancelHold: withRefresh(api.cancelHold),
    onPickupHold: withRefresh(api.pickupHold),
    onMarkLost: withRefresh(api.markLost),
    onMarkDamaged: withRefresh(api.markDamaged),
  }

  return (
    <div className="layout">
      <TopNav showAdmin={user?.role === 'admin'} />
      <ErrorBanner message={error} />
      {user?.role === 'admin' ? (
        <AdminDashboard {...dashboardProps} authors={authors} />
      ) : (
        <UserDashboard {...dashboardProps} />
      )}
    </div>
  )
}

export default App
