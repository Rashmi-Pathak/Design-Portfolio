import HorizontalDragCarousel from './HorizontalDragCarousel';
import {
  REPEAT_STUDIES,
  WGSN_PALETTE,
  COLOURWAY_FAMILIES,
} from './neelaCircusData';

/**
 * RepeatColourStudies — Section 5
 * Area A: Horizontal drag carousel comparing real rim & repeat studies.
 * Area B: WGSN palette swatches extracted from the moodboard paired with
 * the six real tonal coordinate plate suites.
 */
const RepeatColourStudies = ({ onOpenLightbox }) => {
  return (
    <section
      id="neela-colour"
      className="nc-section nc-repeat-colour"
      aria-labelledby="nc-repeat-colour-heading"
    >
      <header className="nc-section__header">
        <p className="nc-eyebrow">Section 05 · Rhythm &amp; Tone</p>
        <h2 id="nc-repeat-colour-heading" className="nc-section__title">
          REPEAT &amp; COLOUR
        </h2>
        <p className="nc-section__subtitle">
          Exploring the pattern through colour and rhythm.
        </p>
      </header>

      {/* Area A — Repeat & Border Studies */}
      <div className="nc-subblock">
        <div className="nc-subblock__head">
          <h3 className="nc-subblock__title">Area A — Repeat &amp; Rim Studies</h3>
          <p className="nc-subblock__desc">
            Comparing placement plates, trellis repeats, stitched trims, and segmented rosette borders.
          </p>
        </div>

        <HorizontalDragCarousel
          ariaLabel="Repeat studies carousel"
          className="nc-repeat-carousel"
          stepPx={320}
        >
          {REPEAT_STUDIES.map((study, idx) => (
            <button
              key={study.id}
              type="button"
              className={`nc-polaroid nc-repeat-card nc-repeat-card--${study.scale}`}
              style={{ '--tilt': `${study.tilt}deg` }}
              onClick={() => onOpenLightbox?.(REPEAT_STUDIES, idx)}
              aria-label={`Inspect ${study.title}`}
            >
              <span className="nc-polaroid__frame">
                <img
                  src={study.src}
                  alt={study.alt}
                  loading="lazy"
                  width="960"
                  height="960"
                  className="nc-polaroid__img"
                />
              </span>
              <span className="nc-repeat-card__info">
                <span className="nc-repeat-card__tag">{study.tag}</span>
                <span className="nc-repeat-card__title">{study.title}</span>
              </span>
            </button>
          ))}
        </HorizontalDragCarousel>
      </div>

      {/* Area B — Colourways & WGSN Palette */}
      <div className="nc-subblock nc-colour-block">
        <div className="nc-subblock__head">
          <h3 className="nc-subblock__title">Area B — WGSN Forecast Palette &amp; Tonal Suites</h3>
          <p className="nc-subblock__desc">
            Contemporary porcelain shades balanced with Jaipur cobalt, periwinkle, terracotta, and warm apricot.
          </p>
        </div>

        <ul className="nc-swatch-strip" aria-label="Neela Circus WGSN colour palette">
          {WGSN_PALETTE.map((chip) => (
            <li key={chip.code || chip.hex} className="nc-swatch-chip">
              <span
                className="nc-swatch-chip__dot"
                style={{ backgroundColor: chip.hex }}
                aria-hidden="true"
              />
              <span className="nc-swatch-chip__meta">
                <span className="nc-swatch-chip__name">{chip.name}</span>
                <span className="nc-swatch-chip__hex">{chip.code || chip.hex}</span>
              </span>
            </li>
          ))}
        </ul>

        <HorizontalDragCarousel
          ariaLabel="Colourway coordinate families carousel"
          className="nc-colourway-carousel"
          stepPx={340}
        >
          {COLOURWAY_FAMILIES.map((cw, idx) => (
            <button
              key={cw.id}
              type="button"
              className="nc-colourway-card"
              onClick={() => onOpenLightbox?.(COLOURWAY_FAMILIES, idx)}
              aria-label={`Inspect colourway: ${cw.title}`}
            >
              <span className="nc-colourway-card__img-wrap">
                <img
                  src={cw.src}
                  alt={cw.alt}
                  loading="lazy"
                  width="1254"
                  height="1254"
                  className="nc-colourway-card__img"
                />
              </span>
              <span className="nc-colourway-card__body">
                <span className="nc-colourway-card__chips" aria-hidden="true">
                  {cw.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="nc-mini-dot"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
                <span className="nc-colourway-card__title">{cw.title}</span>
                <span className="nc-colourway-card__sub">{cw.subtitle}</span>
              </span>
            </button>
          ))}
        </HorizontalDragCarousel>
      </div>
    </section>
  );
};

export default RepeatColourStudies;
