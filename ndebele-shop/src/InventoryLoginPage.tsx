import { useState, type FormEvent } from 'react'
import { ADMIN_AUTH_KEY, API_BASE_URL, toBasicAuth } from './api'
import './App.css'

function InventoryLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    const authorization = toBasicAuth(email.trim(), password)

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        headers: { Accept: 'application/json', Authorization: authorization },
      })
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('The email or password is incorrect.')
        }
        throw new Error(`Could not sign in (HTTP ${response.status}).`)
      }
      sessionStorage.setItem(ADMIN_AUTH_KEY, authorization)
      window.location.assign('/inventory')
    } catch (cause) {
      setError((cause as Error).message || 'Could not connect to the server.')
      setLoading(false)
    }
  }

  return (
    <main className="inventory-login-page">
      <section className="inventory-login-card" aria-labelledby="inventory-login-title">
        <a className="inventory-login-back" href="/">Back to shop</a>
        <p className="inventory-login-eyebrow">Ndebele Craft Shop</p>
        <h1 id="inventory-login-title">Inventory dashboard</h1>
        <p className="inventory-login-description">Sign in with your administrator account to view and manage inventory and orders.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Admin email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && <p className="dashboard-error" role="alert">{error}</p>}
          <button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </section>
    </main>
  )
}

export default InventoryLoginPage
