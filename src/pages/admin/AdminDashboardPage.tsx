import { useCallback, useEffect, useState } from 'react'
import {
  adminAcceptRsvp,
  adminDeclineRsvp,
  adminSignOut,
  adminUpdateFamilySlots,
  adminUpdateGlobalCap,
  getAdminDashboard,
} from '../../lib/adminApi'
import type { AdminDashboard, AdminRsvp } from '../../lib/types'
import './admin.css'

type Notice = { kind: 'info' | 'success' | 'error'; text: string } | null

export function AdminDashboardPage({ onSignOut }: { onSignOut: () => void }) {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState<Notice>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'declined'>('pending')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await getAdminDashboard()
    if (!res.ok) {
      setError(res.error)
      return
    }
    setDashboard(res.data)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleAccept(rsvp: AdminRsvp) {
    setBusyId(rsvp.id)
    const res = await adminAcceptRsvp(rsvp.id, rsvp.invitation_code)
    setBusyId(null)
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.error })
      return
    }
    setNotice({ kind: 'success', text: `Accepted ${rsvp.guest_name}.` })
    void load()
  }

  async function handleDecline(rsvp: AdminRsvp) {
    setBusyId(rsvp.id)
    const res = await adminDeclineRsvp(rsvp.id, rsvp.invitation_code)
    setBusyId(null)
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.error })
      return
    }
    setNotice({ kind: 'info', text: `Declined ${rsvp.guest_name}.` })
    void load()
  }

  async function handleFamilySlots(id: string, value: string) {
    const parsed = value.trim() === '' ? null : Number.parseInt(value, 10)
    if (parsed !== null && (!Number.isFinite(parsed) || parsed < 0)) {
      setNotice({ kind: 'error', text: 'Slot limit must be a positive number.' })
      return
    }
    const res = await adminUpdateFamilySlots(id, parsed)
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.error })
      return
    }
    setNotice({ kind: 'success', text: 'Family allocation updated.' })
    void load()
  }

  async function handleGlobalCap(value: string) {
    const parsed = Number.parseInt(value, 10)
    if (!Number.isFinite(parsed) || parsed < 1) {
      setNotice({ kind: 'error', text: 'Global cap must be a positive number.' })
      return
    }
    const res = await adminUpdateGlobalCap(parsed)
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.error })
      return
    }
    setNotice({ kind: 'success', text: 'Global guest cap updated.' })
    void load()
  }

  async function handleSignOut() {
    await adminSignOut()
    onSignOut()
  }

  if (error && !dashboard) {
    return (
      <section className="section">
        <div className="container admin-narrow">
          <div className="alert alert--error">{error}</div>
        </div>
      </section>
    )
  }

  if (!dashboard) {
    return (
      <section className="section">
        <div className="container text-center">
          <p>Loading dashboard\u2026</p>
        </div>
      </section>
    )
  }

  const globalCap = (dashboard.settings.global_guest_cap as number | undefined) ?? 400
  const filtered = dashboard.rsvps.filter((r) => filter === 'all' || r.status === filter)

  return (
    <section className="section admin">
      <div className="container">
        <div className="admin__header">
          <h2>Wedding dashboard</h2>
          <button type="button" className="btn btn--outline" onClick={handleSignOut}>
            Sign out
          </button>
        </div>

        {notice && (
          <div className={`alert alert--${notice.kind}`} role="status">
            {notice.text}
          </div>
        )}

        {/* Totals */}
        <div className="stat-grid">
          <div className="stat-card card">
            <span className="stat-card__value">{dashboard.totals.accepted}</span>
            <span className="stat-card__label">Confirmed guests</span>
          </div>
          <div className="stat-card card">
            <span className="stat-card__value">
              {dashboard.totals.accepted} / {globalCap}
            </span>
            <span className="stat-card__label">Global capacity</span>
          </div>
          <div className="stat-card card">
            <span className="stat-card__value">{dashboard.totals.pending}</span>
            <span className="stat-card__label">Pending review</span>
          </div>
          <div className="stat-card card">
            <span className="stat-card__value">{dashboard.totals.declined}</span>
            <span className="stat-card__label">Declined</span>
          </div>
        </div>

        {/* Family allocations */}
        <div className="admin__section">
          <h3>Family allocations</h3>
          <p className="admin__hint">
            Configuration-driven: set how many seats each family may reserve.
          </p>
          <div className="family-table">
            <div className="family-table__row family-table__head">
              <span>Family</span>
              <span>Used</span>
              <span>Limit</span>
            </div>
            {dashboard.families.map((f) => (
              <div className="family-table__row" key={f.id}>
                <span className="family-table__name">{f.name}</span>
                <span>
                  {f.used_slots}
                  {f.pending_count > 0 ? ` (+${f.pending_count} pending)` : ''}
                </span>
                <input
                  type="number"
                  min={0}
                  defaultValue={f.max_slots ?? ''}
                  placeholder="Unlimited"
                  onBlur={(e) => void handleFamilySlots(f.id, e.target.value)}
                  aria-label={`Seat limit for ${f.name}`}
                />
              </div>
            ))}
          </div>
          <div className="global-cap">
            <label htmlFor="global-cap">Global guest cap</label>
            <input
              id="global-cap"
              type="number"
              min={1}
              defaultValue={globalCap}
              onBlur={(e) => void handleGlobalCap(e.target.value)}
            />
          </div>
        </div>

        {/* Review queue */}
        <div className="admin__section">
          <div className="admin__section-title">
            <h3>RSVP reviews</h3>
            <div className="admin__filters">
              {(['pending', 'accepted', 'declined', 'all'] as const).map((f) => (
                <button
                  type="button"
                  key={f}
                  className={`admin__filter${filter === f ? ' is-active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="admin__empty">No {filter === 'all' ? '' : filter} RSVPs yet.</p>
          ) : (
            <div className="rsvp-list">
              {filtered.map((r) => (
                <article className="rsvp-list__item card" key={r.id}>
                  <div className="rsvp-list__main">
                    <div className="rsvp-list__top">
                      <span className={`badge badge--${r.status}`}>{r.status}</span>
                      <span className="rsvp-list__family">{r.family_name}</span>
                    </div>
                    <h4>{r.guest_name}</h4>
                    <p className="rsvp-list__meta">
                      Code <strong>{r.invitation_code}</strong> \u00b7 Party of{' '}
                      {r.party_size}
                      {r.confirmation_code ? ` \u00b7 Confirm ${r.confirmation_code}` : ''}
                    </p>
                    {r.guest_names.length > 0 && (
                      <p className="rsvp-list__meta">
                        Guests: {r.guest_names.join(', ')}
                      </p>
                    )}
                    {(r.email || r.phone) && (
                      <p className="rsvp-list__meta">
                        {r.email ? `Email: ${r.email}` : ''}
                        {r.email && r.phone ? ' \u00b7 ' : ''}
                        {r.phone ? `Phone: ${r.phone}` : ''}
                      </p>
                    )}
                    {r.dietary_notes && (
                      <p className="rsvp-list__meta">Dietary: {r.dietary_notes}</p>
                    )}
                  </div>
                  {r.status === 'pending' && (
                    <div className="rsvp-list__actions">
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={busyId === r.id}
                        onClick={() => void handleAccept(r)}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline"
                        disabled={busyId === r.id}
                        onClick={() => void handleDecline(r)}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}