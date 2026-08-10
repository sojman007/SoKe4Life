import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import { storyChapters } from '../data/content'
import './content.css'

export function StoryPage() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Our story"
          title="Every love has a beginning"
          subtitle="A short timeline of how we found each other."
        />
        <div className="timeline">
          {storyChapters.map((chapter) => (
            <article className="timeline__item" key={chapter.title}>
              <div className="timeline__marker" aria-hidden="true" />
              <div className="timeline__card card">
                <span className="timeline__date">{chapter.date}</span>
                <h3 className="timeline__title">{chapter.title}</h3>
                <p>{chapter.text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="text-center mt-lg">
          <Link to="/events" className="btn btn--primary">
            See the events
          </Link>
        </div>
      </div>
    </section>
  )
}