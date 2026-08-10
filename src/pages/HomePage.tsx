import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { siteConfig } from '../config/site'
import { useCountdown } from '../lib/useCountdown'
import './home.css'

const units: Array<{ key: 'days' | 'hours' | 'minutes' | 'seconds'; label: string }> = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
]

function formattedCountdown(target: string) {
  const d = new Date(target)
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function HomePage() {
  const { partnerA, partnerB } = siteConfig.couple
  const countdown = useCountdown(siteConfig.date.iso)
  const dateLine = useMemo(
    () => formattedCountdown(siteConfig.date.iso),
    [],
  )

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero__overlay" />
        <div className="container hero__content">
          <span className="hero__eyebrow">{dateLine}</span>
          <h1 className="hero__names">
            {partnerA}
            <span className="hero__amp">&</span>
            {partnerB}
          </h1>
          <p className="hero__tagline">
            Together with their families, we joyfully invite you to celebrate
            our wedding day.
          </p>
          <Link to="/rsvp" className="btn btn--primary hero__cta">
            RSVP
          </Link>
        </div>
      </section>

      {/* Countdown */}
      <section className="section countdown">
        <div className="container">
          <p className="countdown__label">The celebration begins in</p>
          <div className="countdown__grid">
            {units.map((u) => (
              <div className="countdown__unit" key={u.key}>
                <span className="countdown__value">
                  {String(countdown[u.key]).padStart(2, '0')}
                </span>
                <span className="countdown__unit-label">{u.label}</span>
              </div>
            ))}
          </div>
          {countdown.done && (
            <p className="countdown__done">We did it — thank you for celebrating with us!</p>
          )}
          <div className="divider" aria-hidden="true">
            &#10023;
          </div>
        </div>
      </section>

      {/* Welcome note */}
      <section className="section section--tinted">
        <div className="container text-center" style={{ maxWidth: '46rem' }}>
          <span className="section__eyebrow">Welcome</span>
          <h2 className="section__title">Our love story</h2>
          <p>
            We cannot wait to share the most special day of our lives with the
            people we love most. This is your home for all the details — from
            the schedule of events to travel tips, and your RSVP.
          </p>
          <Link to="/our-story" className="btn btn--outline mt-md">
            Read our story
          </Link>
        </div>
      </section>
    </>
  )
}