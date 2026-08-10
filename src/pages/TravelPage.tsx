import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import { siteConfig } from '../config/site'
import './content.css'

const travelInfo = [
  {
    icon: '\u2708\uFE0F',
    title: 'Getting here',
    points: [
      'Fly into Murtala Muhammed International Airport (LOS), Lagos.',
      'We recommend arriving a day early to settle in.',
      'Shared transfers from select hotels will be arranged.',
    ],
  },
  {
    icon: '\uD83C\uDFE8',
    title: 'Where to stay',
    points: [
      'A room block is reserved at partner hotels near the venue.',
      'Mention "SoKe 4 Life" for the wedding rate.',
      'Full accommodation list coming soon.',
    ],
  },
  {
    icon: '\uD83D\uDE97',
    title: 'Getting around',
    points: [
      'Car service and ride-hailing apps are widely available.',
      'There is on-site parking at the venue.',
      'Designated drivers will get a gift \u2014 just saying.',
    ],
  },
]

export function TravelPage() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Good to know"
          title="Travel & accommodations"
          subtitle={`Everything you need to plan your journey to ${siteConfig.venue.city}.`}
        />
        <div className="info-grid">
          {travelInfo.map((item) => (
            <article className="info-card card" key={item.title}>
              <div className="info-card__icon" aria-hidden="true">
                {item.icon}
              </div>
              <h3 className="info-card__title">{item.title}</h3>
              <ul>
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="text-center mt-lg">
          <Link to="/rsvp" className="btn btn--primary">
            RSVP now
          </Link>
        </div>
      </div>
    </section>
  )
}