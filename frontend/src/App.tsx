import { useEffect, useState } from 'react'
import './App.css'
import AdminPage from './Pages/AdminPage'
import AuthPage from './Pages/AuthPage'
import Home from './Pages/Home'
import VendorPage from './Pages/VendorPage'
import { getCurrentUser, login, logout, signup, signupVendor, type AuthUser } from './services/auth'

function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAccount, setShowAccount] = useState(window.location.hash === '#account')
  const [showAdmin, setShowAdmin] = useState(window.location.hash === '#admin')
  const [showVendor, setShowVendor] = useState(window.location.hash === '#vendor')

  useEffect(() => {
    function syncRoute() {
      setShowAccount(window.location.hash === '#account')
      setShowAdmin(window.location.hash === '#admin')
      setShowVendor(window.location.hash === '#vendor')
    }

    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to check your sign-in status.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => { active = false }
  }, [])

  async function handleLogin(email: string, password: string) {
    setError('')
    try {
      setUser(await login(email, password))
      if (window.location.hash !== '#vendor') window.location.hash = ''
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to sign in.')
    }
  }

  async function handleSignup(name: string, email: string, password: string) {
    setError('')
    try {
      setUser(await signup(name, email, password))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to create your account.')
    }
  }

  async function handleVendorSignup(name: string, email: string, password: string) {
    setError('')
    try {
      setUser(await signupVendor(name, email, password))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to create your vendor account.')
    }
  }

  async function handleLogout() {
    setError('')
    try {
      await logout()
      setUser(null)
      window.location.hash = window.location.hash === '#vendor' ? 'vendor' : 'account'
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to sign out.')
    }
  }

  return (
    showVendor ? (
      <VendorPage user={user} isLoading={isLoading} error={error} onLogin={handleLogin} onSignup={handleVendorSignup} onLogout={handleLogout} onClearError={() => setError('')} />
    ) : showAdmin ? (
      <AdminPage user={user} isLoading={isLoading} onLogout={handleLogout} />
    ) : showAccount ? (
      <AuthPage
        user={user}
        isLoading={isLoading}
        error={error}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onLogout={handleLogout}
        onClearError={() => setError('')}
      />
    ) : (
      <Home accountName={user?.name} isAdmin={user?.role === 'admin'} isVendor={user?.role === 'vendor'} />
    )
  )
}

export default App
