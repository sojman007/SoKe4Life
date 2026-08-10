import { SectionHeading } from '../components/SectionHeading'
import { siteConfig } from '../config/site'
import './content.css'

export function RegistryPage() {
  return (
    <section className="section">
      <div className="container registry-container">
        <SectionHeading
          eyebrow="With love"
          title="Gifts & registry"
          subtitle={siteConfig.registry.message}
        />
        <div className="registry-box">
          <p className="registry-box__label">Account name</p>
          <p className="registry-box__value">{siteConfig.registry.accountName}</p>
          <p className="registry-box__label">Account number</p>
          <p className="registry-box__value">{siteConfig.registry.accountNumber}</p>
          <p className="registry-box__label">Bank</p>
          <p className="registry-box__value">{siteConfig.registry.bank}</p>
        </div>
        <p className="text-center mt-md" style={{ color: 'var(--color-ink-soft)' }}>
          Not sure what to give? Your presence at our wedding is the greatest
          gift of all.
        </p>
      </div>
    </section>
  )
}