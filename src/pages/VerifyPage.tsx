import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { lookupConfirmation } from '../lib/rsvpApi'
import type { ConfirmationResult } from '../lib/rsvpApi'
import { siteConfig } from '../config/site'

type VerifyStatus =
  | { state: 'loading'; result: null }
  | { state: 'valid'; result: ConfirmationResult }
  | { state: 'invalid'; result: string }

export function VerifyPage() {
  const { code } = useParams<{ code: string }>()
  const [status, setStatus] = useState<VerifyStatus>({
    state: 'loading',
    result: null,
  })

  useEffect(() => {
    if (!code) {
      setStatus({ state: 'invalid', result: 'Missing confirmation code.' })
      return
    }
    setStatus({ state: 'loading', result: null })
    void lookupConfirmation(code).then((res) => {
      if (!res.ok) {
        setStatus({ state: 'invalid', result: res.error })
        return
      }
      if (!res.data.found || res.data.status !== 'accepted') {
        setStatus({
          state: 'invalid',
          result: 'This confirmation code is not valid or has not been accepted.',
        })
        return
      }
      setStatus({ state: 'valid', result: res.data })
    })
  }, [code])

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '34rem' }}>
        <h2 className="text-center">Invitation verification</h2>
        <p className="text-center" style={{ color: 'var(--color-ink-soft)' }}>
          Scan the QR code or enter a confirmation code to verify a guest at
          the entrance.
        </p>

        {status.state === 'loading' && (
          <p className="text-center mt-md">Checking invitation\u2026</p>
        )}

        {status.state === 'invalid' && (
          <div className="alert alert--error">{status.result}</div>
        )}

        {status.state === 'valid' &&
          status.result.found &&
          status.result.status === 'accepted' && (
            <div className="card mt-md">
              <div className="alert alert--success">Invitation verified.</div>
              <dl className="verify-details">
                <dt>Guest</dt>
                <dd>{status.result.guest_name}</dd>
                <dt>Party size</dt>
                <dd>{status.result.party_size}</dd>
                <dt>Family</dt>
                <dd>{status.result.family_name}</dd>
                <dt>Confirmation</dt>
                <dd>{status.result.confirmation_code}</dd>
              </dl>
              <p
                className="text-center"
                style={{ color: 'var(--color-ink-soft)', fontSize: '0.85rem' }}
              >
                {siteConfig.date.label} \u00b7 {siteConfig.venue.name}
              </p>
            </div>
          )}
      </div>
    </section>
  )
}