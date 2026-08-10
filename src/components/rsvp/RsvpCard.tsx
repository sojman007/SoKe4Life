import { useState } from 'react'
import type { FormEvent } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { submitRsvp } from '../../lib/rsvpApi'
import type { InvitationLookup } from '../../lib/types'
import { siteConfig } from '../../config/site'
import './rsvpCard.css'

interface RsvpCardProps {
  lookup: InvitationLookup
  onSubmitted: () => void
}

export function RsvpCard({ lookup, onSubmitted }: RsvpCardProps) {
  const invitation = lookup.invitation
  const rsvp = lookup.rsvp ?? null

  if (!invitation) {
    return (
      <div className="alert alert--error">
        Something went wrong while looking up your invitation.
      </div>
    )
  }

  if (rsvp?.status === 'accepted') {
    return (
      <InvitationCard
        invitation={invitation}
        guestName={rsvp.guest_name}
        confirmationCode={rsvp.confirmation_code ?? ''}
      />
    )
  }

  if (rsvp?.status === 'declined') {
    return (
      <div className="rsvp-message">
        <p className="section__eyebrow" aria-hidden="true">
          With regret
        </p>
        <h3>This invitation was not accepted</h3>
        <p>
          We are honored you responded. At this time, our guest list has been
          finalized and we are unable to make space. Please reach out to the
          couple if you have any questions.
        </p>
      </div>
    )
  }

  return (
    <RsvpFormInvite invitation={invitation} rsvp={rsvp} onSubmitted={onSubmitted} />
  )
}

function InvitationCard({
  invitation,
  guestName,
  confirmationCode,
}: {
  invitation: NonNullable<InvitationLookup['invitation']>
  guestName: string
  confirmationCode: string
}) {
  const verificationUrl = `${window.location.origin}/verify/${confirmationCode}`
  const payload = JSON.stringify({
    name: guestName,
    code: invitation.code,
    confirmation: confirmationCode,
    event: siteConfig.date.label,
  })

  return (
    <div className="invitation-card">
      <div className="invitation-card__inner">
        <span className="invitation-card__eyebrow">You\u2019re confirmed!</span>
        <h3 className="invitation-card__names">
          {siteConfig.couple.partnerA} &amp; {siteConfig.couple.partnerB}
        </h3>
        <p className="invitation-card__meta">
          {siteConfig.date.label} \u00b7 {siteConfig.venue.name},{' '}
          {siteConfig.venue.city}
        </p>
        <p className="invitation-card__guest-name">{guestName}</p>
      </div>
      <div className="invitation-card__qr">
        <QRCodeSVG value={payload} size={148} includeMargin />
        <span className="invitation-card__code">{confirmationCode}</span>
        <p>
          Please present this QR code at the entrance. Save this page so you
          have it on the day.
        </p>
        <a className="btn btn--outline" href={verificationUrl} target="_blank" rel="noreferrer">
          View verification page
        </a>
      </div>
    </div>
  )
}

function RsvpFormInvite({
  invitation,
  rsvp,
  onSubmitted,
}: {
  invitation: NonNullable<InvitationLookup['invitation']>
  rsvp: InvitationLookup['rsvp'] | null
  onSubmitted: () => void
}) {
  const [guestName, setGuestName] = useState(rsvp?.guest_name ?? '')
  const [email, setEmail] = useState(rsvp?.email ?? '')
  const [phone, setPhone] = useState(rsvp?.phone ?? '')
  const [partySize, setPartySize] = useState(String(rsvp?.party_size ?? 1))
  const [guestNames, setGuestNames] = useState(rsvp?.guest_names.join(', ') ?? '')
  const [dietaryNotes, setDietaryNotes] = useState(rsvp?.dietary_notes ?? '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const maxAllowed = invitation.max_slots ?? 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    const size = Number.parseInt(partySize, 10)
    if (!guestName.trim()) {
      setError('Please tell us your name.')
      return
    }
    if (!Number.isFinite(size) || size < 1) {
      setError('Please select how many guests are attending.')
      return
    }

    setSubmitting(true)
    const res = await submitRsvp(invitation.id, {
      guestName: guestName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      partySize: size,
      guestNames: guestNames
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean),
      dietaryNotes: dietaryNotes.trim(),
    })
    setSubmitting(false)

    if (res.ok) {
      setSubmitted(true)
      onSubmitted()
    } else {
      setError(res.error ?? 'Something went wrong. Please try again.')
    }
  }

  if (submitted) {
    return (
      <div className="rsvp-message">
        <p className="section__eyebrow" aria-hidden="true">
          Thank you
        </p>
        <h3>Your RSVP has been received</h3>
        <p>
          Our wedding coordinator will review your reservation. When it is
          confirmed, this page will show your invitation code. We can\u2019t wait to
          celebrate with you!
        </p>
      </div>
    )
  }

  return (
    <form className="card rsvp-form" onSubmit={handleSubmit}>
      <p className="rsvp-form__notice">
        This invitation is for <strong>{invitation.guest_name}</strong> of{' '}
        <strong>{invitation.family_name}</strong> (code {invitation.code}).
        {maxAllowed > 0 ? (
          <span> Your family\u2019s reserved capacity is {maxAllowed} guests.</span>
        ) : (
          <span> Capacity is managed by the family.</span>
        )}
      </p>
      <div className="field">
        <label htmlFor="guest-name">Full name</label>
        <input
          id="guest-name"
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          required
        />
      </div>
      <div className="rsvp-form__row">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="party-size">How many people are attending?</label>
        <select
          id="party-size"
          value={partySize}
          onChange={(e) => setPartySize(e.target.value)}
          required
        >
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={String(n)}>
              {n} {n === 1 ? 'person' : 'people'}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="guest-names">Names of additional guests</label>
        <textarea
          id="guest-names"
          value={guestNames}
          onChange={(e) => setGuestNames(e.target.value)}
          placeholder="Comma-separated names, e.g. Ada Obi, Tunde Bello"
        />
      </div>
      <div className="field">
        <label htmlFor="dietary-notes">Dietary requirements</label>
        <textarea
          id="dietary-notes"
          value={dietaryNotes}
          onChange={(e) => setDietaryNotes(e.target.value)}
          placeholder="Allergies, vegetarian, etc."
        />
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      <button type="submit" className="btn btn--primary" disabled={submitting}>
        {submitting ? 'Sending\u2026' : 'Submit RSVP'}
      </button>
    </form>
  )
}