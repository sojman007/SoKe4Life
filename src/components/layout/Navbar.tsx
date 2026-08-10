import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { siteConfig } from '../../config/site'
import './layout.css'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/events', label: 'Events' },
  { to: '/wedding-party', label: 'Wedding Party' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/travel', label: 'Travel' },
  { to: '/registry', label: 'Registry' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="navbar">
      <nav className="container navbar__inner" aria-label="Primary">
        <Link to="/" className="navbar__brand" onClick={() => setOpen(false)}>
          <span className="navbar__monogram">{siteConfig.couple.monogram}</span>
          <span className="navbar__title">{siteConfig.title}</span>
        </Link>

        <button
          type="button"
          className={`navbar__toggle${open ? ' is-open' : ''}`}
          aria-expanded={open}
          aria-controls="nav-list"
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <ul
          id="nav-list"
          className={`navbar__list${open ? ' is-open' : ''}`}
        >
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  isActive ? 'navbar__link is-active' : 'navbar__link'
                }
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink
              to="/rsvp"
              className="btn btn--primary navbar__cta"
              onClick={() => setOpen(false)}
            >
              RSVP
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  )
}