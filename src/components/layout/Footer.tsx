import { Link } from 'react-router-dom'
import { siteConfig } from '../../config/site'
import './layout.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__names" aria-hidden="true">
          {siteConfig.couple.partnerA} & {siteConfig.couple.partnerB}
        </p>
        <p className="footer__date">{siteConfig.date.label}</p>
        <p className="footer__note">
          Built with love for family and friends. Have questions?{' '}
          <a href={`mailto:${siteConfig.contact.email}`}>
            {siteConfig.contact.email}
          </a>
        </p>
        <Link to="/admin" className="footer__admin">
          Couple sign in
        </Link>
      </div>
    </footer>
  )
}