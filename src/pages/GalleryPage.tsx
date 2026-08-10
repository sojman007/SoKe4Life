import { useState } from 'react'
import { SectionHeading } from '../components/SectionHeading'
import { galleryPhotos } from '../data/content'
import './content.css'

export function GalleryPage() {
  const [active, setActive] = useState<number | null>(null)

  const open = active ?? null
  const navigate = (dir: 1 | -1) => {
    if (open === null) return
    setActive((open + dir + galleryPhotos.length) % galleryPhotos.length)
  }

  return (
    <section className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Moments"
          title="A few of our favorite memories"
          subtitle="Tap any photo to take a closer look."
        />
        <div className="gallery-grid">
          {galleryPhotos.map((photo, i) => (
            <button
              type="button"
              key={photo.label}
              className="gallery-card"
              onClick={() => setActive(i)}
              aria-label={`View photo: ${photo.caption}`}
            >
              <span className="gallery-card__image" style={{ ['--hue' as string]: photo.hue }} />
              <span className="gallery-card__overlay">
                <span className="gallery-card__caption">{photo.caption}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <button
            type="button"
            className="lightbox__close"
            onClick={() => setActive(null)}
            aria-label="Close photo viewer"
          >
            &times;
          </button>
          <div
            className="lightbox__swatch"
            style={{ ['--hue' as string]: galleryPhotos[open].hue }}
          />
          <p className="lightbox__caption">{galleryPhotos[open].caption}</p>
          <div className="lightbox__nav">
            <button type="button" className="btn btn--outline" onClick={() => navigate(-1)}>
              &#8592; Previous
            </button>
            <button type="button" className="btn btn--outline" onClick={() => navigate(1)}>
              Next &#8594;
            </button>
          </div>
        </div>
      )}
    </section>
  )
}