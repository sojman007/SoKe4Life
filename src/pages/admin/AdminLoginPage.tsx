import { useState } from 'react'
import type { FormEvent } from 'react'
import { SectionHeading } from '../../components/SectionHeading'
import { adminSignIn } from '../../lib/adminApi'
import './admin.css'

export function AdminLoginPage({ onAuthed }: { onAuthed: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await adminSignIn(email.trim(), password)
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    onAuthed()
  }

  return (
    <section className="section">
      <div className="container admin-narrow">
        <SectionHeading eyebrow="Couple only" title="Sign in" />
        <form className="card admin-login" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          {error && <div className="alert alert--error">{error}</div>}
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? 'Signing in\u2026' : 'Sign in'}
          </button>
        </form>
      </div>
    </section>
  )
}