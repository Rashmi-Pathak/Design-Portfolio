import { NEELA_BG_SRC } from './neelaCircusData';

/**
 * NeelaCircusBackground
 * Single continuous archival parchment-and-blue illustrated background fixed behind
 * all sections of the Neela Circus collection. Never restarts per section or scrolls away.
 */
const NeelaCircusBackground = () => {
  return (
    <div className="nc-continuous-bg" aria-hidden="true">
      <div
        className="nc-continuous-bg__art"
        style={{ backgroundImage: `url('${NEELA_BG_SRC}')` }}
      />
      <div className="nc-continuous-bg__veil" />
    </div>
  );
};

export default NeelaCircusBackground;
