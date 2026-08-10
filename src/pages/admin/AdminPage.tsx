import { useEffect, useState } from 'react'
import { AdminLoginPage } from './AdminLoginPage'
import { AdminDashboardPage } from './AdminDashboardPage'
import { getAdminSession } from '../../lib/adminApi'

export function AdminPage() {
  const [sessionState, setSessionState] = useState<'loading' | 'authed' | 'anon'>(
    'loading',
  )

  useEffect(() => {
    let cancelled = false
    void getAdminSession().then((token) => {
      if (cancelled) return
      setSessionState(token ? 'authed' : 'anon')
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (sessionState === 'loading') {
    return (
      <section className="section">
        <div className="container text-center">
          <p>Checking session\u2026</p>
        </div>
      </section>
    )
  }

  if (sessionState === 'anon') {
    return <AdminLoginPage onAuthed={() => setSessionState('authed')} />
  }

  return (
    <AdminDashboardPage
      onSignOut={() => setSessionState('anon')}
    />
  )
}