import { useState, type FormEvent } from 'react'
import type { AuthUser } from '../services/auth'

type AuthPageProps = {
  user: AuthUser | null
  isLoading: boolean
  error: string
  onLogin: (email: string, password: string) => Promise<void>
  onSignup: (name: string, email: string, password: string) => Promise<void>
  onLogout: () => Promise<void>
  onClearError: () => void
}

export default function AuthPage({ user, isLoading, error, onLogin, onSignup, onLogout, onClearError }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (mode === 'signup' && password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    setFormError('')
    setIsSubmitting(true)
    try {
      if (mode === 'signup') {
        await onSignup(name.trim(), email.trim(), password)
      } else {
        await onLogin(email.trim(), password)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function switchMode(nextMode: 'login' | 'signup') {
    setMode(nextMode)
    setPassword('')
    setConfirmPassword('')
    setFormError('')
    onClearError()
  }

  function clearErrors() {
    setFormError('')
    onClearError()
  }

  async function handleLogout() {
    setIsSubmitting(true)
    try {
      await onLogout()
      setMode('login')
      setPassword('')
      setConfirmPassword('')
      setFormError('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <a className="brand auth-brand" href="#" aria-label="Flipmart home">
          <span className="brand-mark">f<span>.</span></span><span>flipmart</span>
        </a>
        {isLoading ? (
          <div className="auth-loading" role="status">Checking your account…</div>
        ) : user ? (
          <div className="auth-content">
            <span className="auth-kicker">YOUR FLIPMART ACCOUNT</span>
            <h1 id="auth-title">Welcome{user.name ? `, ${user.name}` : ' back'}.</h1>
            <p className="auth-description">You’re signed in as <strong>{user.email}</strong>.</p>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="button" onClick={handleLogout} disabled={isSubmitting}>
              {isSubmitting ? 'Logging out…' : 'Log out'}
            </button>
            <a className="auth-back-link" href="#">Continue shopping</a>
          </div>
        ) : (
          <div className="auth-content">
            <span className="auth-kicker">{mode === 'signup' ? 'JOIN FLIPMART' : 'WELCOME BACK'}</span>
            <h1 id="auth-title">{mode === 'signup' ? 'Create your account' : 'Sign in to your account'}</h1>
            <p className="auth-description">
              {mode === 'signup' ? 'Create an account to keep your favorite finds close.' : 'Sign in to keep your favorite finds close.'}
            </p>
            {(formError || error) && (
              <p className="auth-error" role="alert">
                {formError || error}
                <button type="button" aria-label="Dismiss error" onClick={clearErrors}>×</button>
              </p>
            )}
            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <>
                  <label htmlFor="auth-name">Full name</label>
                  <input
                    autoComplete="name"
                    id="auth-name"
                    maxLength={100}
                    name="name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    required
                  />
                </>
              )}
              <label htmlFor="auth-email">Email address</label>
              <input
                autoComplete="email"
                id="auth-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
              <label htmlFor="auth-password">Password</label>
              <input
                autoComplete="current-password"
                id="auth-password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => { setPassword(event.target.value); setFormError('') }}
                placeholder="Enter your password"
                minLength={mode === 'signup' ? 8 : undefined}
                maxLength={mode === 'signup' ? 72 : undefined}
                required
              />
              {mode === 'signup' && (
                <>
                  <label htmlFor="auth-confirm-password">Confirm password</label>
                  <input
                    autoComplete="new-password"
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => { setConfirmPassword(event.target.value); setFormError('') }}
                    placeholder="Enter your password again"
                    minLength={8}
                    maxLength={72}
                    required
                  />
                </>
              )}
              <button className="auth-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? (mode === 'signup' ? 'Creating account…' : 'Signing in…')
                  : (mode === 'signup' ? 'Create account' : 'Sign in')}
              </button>
            </form>
            <button
              className="auth-switch"
              type="button"
              onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
            >
              {mode === 'signup' ? 'Already have an account? Sign in' : 'New to Flipmart? Sign up'}
            </button>
            <a className="auth-back-link" href="#">Back to the store</a>
          </div>
        )}
      </section>
    </main>
  )
}
