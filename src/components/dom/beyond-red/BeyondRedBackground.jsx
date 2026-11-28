import { BEYOND_RED_BG_SRC } from './beyondRedData';

/**
 * BeyondRedBackground
 * Continuous dark exhibition atmosphere using the supplied black-and-gold
 * blurred background image, anchored behind the entire Beyond Red experience.
 */
const BeyondRedBackground = () => (
  <div className="br-bg" aria-hidden="true">
    <div
      className="br-bg__image"
      style={{ backgroundImage: `url('${BEYOND_RED_BG_SRC}')` }}
    />
    <div className="br-bg__vignette" />
  </div>
);

export default BeyondRedBackground;
