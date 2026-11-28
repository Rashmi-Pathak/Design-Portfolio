import { STORY_COPY, STORY_PHOTOS, STORY_THEMES } from './beyondRedData';

/**
 * StorySection — Section 01 ("The Story")
 * Editorial magazine spread pairing the original inspiration board,
 * overlapping romantic photography, yellow-and-black colour references,
 * and Surabhi's story copy.
 */
const StorySection = ({ onOpenLightbox }) => {
  const [board, collage, eclipse, pets, encounter, glance] = STORY_PHOTOS;

  return (
    <section id="br-story" className="br-section br-story" aria-labelledby="br-story-heading">
      <div className="br-container">
        <header className="br-section__header">
          <p className="br-eyebrow">01 — The Story</p>
          <h2 id="br-story-heading" className="br-section__title">
            BEYOND <span className="is-gold">RED</span>
          </h2>
          <p className="br-section__subtitle">Not every love story begins in red.</p>
        </header>

        <div className="br-story__spread">
          {/* Left Column: Editorial Text & Theme Index */}
          <div className="br-story__editorial">
            <blockquote className="br-story__quote">{STORY_COPY.lead}</blockquote>
            <p className="br-story__body">{STORY_COPY.body}</p>

            <div className="br-story__swatches" aria-label="Yellow and black colour references">
              <div className="br-story__swatch">
                <span className="br-story__dot is-yellow" aria-hidden="true" />
                <span>Golden Yellow · Warmth &amp; Presence</span>
              </div>
              <div className="br-story__swatch">
                <span className="br-story__dot is-black" aria-hidden="true" />
                <span>Deep Charcoal · Depth &amp; Shelter</span>
              </div>
            </div>

            <ul className="br-story__themes" aria-label="Collection emotional themes">
              {STORY_THEMES.map((theme) => (
                <li key={theme} className="br-story__theme-tag">
                  {theme}
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Asymmetric Magazine Collage */}
          <div className="br-story__collage">
            <button
              type="button"
              className="br-story__card br-story__card--main"
              onClick={() => onOpenLightbox?.(STORY_PHOTOS, 0)}
              aria-label={`Inspect ${board.title}`}
            >
              <img src={board.src} alt={board.title} loading="lazy" />
              <span className="br-story__cap">{board.caption}</span>
            </button>

            <button
              type="button"
              className="br-story__card br-story__card--float-a"
              onClick={() => onOpenLightbox?.(STORY_PHOTOS, 1)}
              aria-label={`Inspect ${collage.title}`}
            >
              <img src={collage.src} alt={collage.title} loading="lazy" />
            </button>

            <button
              type="button"
              className="br-story__card br-story__card--float-b"
              onClick={() => onOpenLightbox?.(STORY_PHOTOS, 2)}
              aria-label={`Inspect ${eclipse.title}`}
            >
              <img src={eclipse.src} alt={eclipse.title} loading="lazy" />
            </button>

            <button
              type="button"
              className="br-story__card br-story__card--float-c"
              onClick={() => onOpenLightbox?.(STORY_PHOTOS, 3)}
              aria-label={`Inspect ${pets.title}`}
            >
              <img src={pets.src} alt={pets.title} loading="lazy" />
            </button>
          </div>
        </div>

        {/* Supporting Cinema References */}
        <div className="br-story__strip">
          {[encounter, glance].map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              className="br-story__mini"
              onClick={() => onOpenLightbox?.(STORY_PHOTOS, i + 4)}
            >
              <img src={photo.src} alt={photo.title} loading="lazy" />
              <div className="br-story__mini-meta">
                <span className="br-story__mini-title">{photo.title}</span>
                <span className="br-story__mini-sub">{photo.caption}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StorySection;
