import { SectionHeading } from '../components/SectionHeading'
import { siteConfig } from '../config/site'
import './content.css'

interface EventItem {
  time: string
  title: string
  description: string
}

const schedule: EventItem[] = [
  {
    time: '1:00 PM',
    title: 'Traditional Ceremony',
    description:
      'A celebration of love, culture, and family as we honor both traditions.',
  },
  {
    time: '3:00 PM',
    title: 'White Wedding Ceremony',
    description: 'The exchange of vows and rings before family and friends.',
  },
  {
    time: '6:00 PM',
    title: 'Cocktail Hour',
    description: 'Drinks, canap\u00e9s, and good company while we take photos.',
  },
  {
    time: '7:00 PM',
    title: 'Reception & Dinner',
    description: 'Toasts, first dance, and a celebration dinner under the stars.',
  },
  {
    time: '10:00 PM',
    title: 'Dancing & Open Bar',
    description: 'The party you\u2019ve all been waiting for. Join us on the dance floor!',
  },
]

export function EventsPage() {
  return (
    <>
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="The big day"
            title="Schedule of events"
            subtitle={`${siteConfig.date.label} at ${siteConfig.date.time}`}
          />

          <div className="event-banner">
            <div>
              <h3 className="event-banner__venue">{siteConfig.venue.name}</h3>
              <p className="event-banner__address">
                {siteConfig.venue.address}, {siteConfig.venue.city}
              </p>
            </div>
            <a
              className="btn btn--outline"
              href={siteConfig.venue.mapUrl}
              target="_blank"
              rel="noreferrer"
            >
              Get directions
            </a>
          </div>

          <ol className="schedule">
            {schedule.map((item, i) => (
              <li className="schedule__item" key={item.title}>
                <span className="schedule__index">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="schedule__body">
                  <time className="schedule__time">{item.time}</time>
                  <h3 className="schedule__title">{item.title}</h3>
                  <p className="schedule__desc">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}