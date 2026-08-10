import { SectionHeading } from '../components/SectionHeading'

interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="section">
      <div className="container">
        <SectionHeading eyebrow="Coming soon" title={title} />
        <p className="text-center">This page is on its way. Check back soon!</p>
      </div>
    </section>
  )
}