import { SectionHeading } from '../components/SectionHeading'
import { weddingParty } from '../data/content'
import './content.css'

export function PartyPage() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Our people"
          title="The wedding party"
          subtitle="The incredible people standing by our side on the big day."
        />
        {weddingParty.map((group) => (
          <div className="party-group" key={group.label}>
            <h3 className="party-group__label">{group.label}</h3>
            <div className="party-grid">
              {group.members.map((m) => (
                <article className="party-card card" key={m.name}>
                  <div className="party-card__avatar" aria-hidden="true">
                    {m.name.charAt(0)}
                  </div>
                  <h4 className="party-card__name">{m.name}</h4>
                  <p className="party-card__role">{m.role}</p>
                  <p className="party-card__relation">{m.relation}</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}