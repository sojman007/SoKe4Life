import { useState } from 'react'
import type { FormEvent } from 'react'
import { SectionHeading } from '../components/SectionHeading'
import { RsvpCard } from '../components/rsvp/RsvpCard'
import { lookupInvitation } from '../lib/rsvpApi'
import type { InvitationLookup } from '../lib/types'
import './rsvp.css'

function CodeGate({
  onResolved,
}: {
  onResolved: (lookup: InvitationLookup) => void
}) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!code.trim()) {
      setError('Please enter the invitation code from your invitation.')
      return
    }
    setError('')
    setLoading(true)
    const res = await lookupInvitation(code)
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    if (!res.data.found) {
      setError('We couldn\u2019t find that invitation code. Please double-check your invite.')
      return
    }
    onResolved(res.data)
  }

  return (
    <div className="rsvp-gate">
      <form className="card rsvp-gate__form" onSubmit={handleSubmit}>
        <h3>Find your invitation</h3>
        <p>
          Enter the code printed on your invitation or shared with you by the
          couple.
        </p>
        <div className="field">
          <label htmlFor="invite-code">Invitation code</label>
          <input
            id="invite-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. AUNTADA01"
            autoCapitalize="characters"
            autoComplete="off"
          />
        </div>
        {error && <div className="alert alert--error">{error}</div>}
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Checking\u2026' : 'Continue'}
        </button>
      </form>
    </div>
  )
}

export function RsvpPage() {
  const [lookup, setLookup] = useState<InvitationLookup | null>(null)
  const [justSubmitted, setJustSubmitted] = useState(false)

  if (!lookup) {
    return (
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="RSVP"
            title="Will you be there?"
            subtitle="Kindly respond by September 15, 2026."
          />
          <CodeGate onResolved={setLookup} />
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="RSVP"
          title={lookup.invitation ? `Welcome, ${lookup.invitation.guest_name}` : 'RSVP'}
        />
        {justSubmitted ? (
          <div className="rsvp-pending">
            <p className="section__eyebrow" aria-hidden="true">
              Thank you
            </p>
            <h3>Your response has been received</h3>
            <p>
              Our wedding coordinator will review your reservation and you will
              find your confirmation here shortly. We can\u2019t wait to celebrate
              with you!
            </p>
            <button
              type="button"
              className="btn btn--outline mt-md"
              onClick={() => setJustSubmitted(false)}
            >
              Check status
            </button>
          </div>
        ) : (
          <RsvpCard
            lookup={lookup}
            onSubmitted={() => setJustSubmitted(true)}
          />
        )}
      </div>
    </section>
  )
}