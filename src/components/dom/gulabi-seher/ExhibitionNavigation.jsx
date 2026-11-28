import { useAudio } from '../../../context/AudioManager';

const NAV_SECTIONS = [
  { id: 'gs-hero', label: '01 — THE LEHENGA' },
  { id: 'gs-making', label: '02 — THE MAKING' },
  { id: 'gs-swatches', label: '03 — SWATCH ARCHIVE' },
  { id: 'gs-finale', label: '04 — THE ARTWORK' },
];

/**
 * ExhibitionNavigation — Sticky Midnight Rose Atelier header matching portfolio conventions.
 */
const ExhibitionNavigation = ({ activeSection, onNavigate, onExit }) => {
  const { isMuted, toggleMute } = useAudio();

  return (
    <header className="gs-nav">
      <div className="gs-nav__left">
        <button type="button" className="gs-nav__back" onClick={onExit}>
          ← HALLWAY
        </button>
        <span className="gs-nav__brand">GULABI SHEHER</span>
      </div>

      <nav className="gs-nav__links" aria-label="Exhibition Sections">
        {NAV_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={activeSection === sec.id ? 'is-active' : ''}
            onClick={() => onNavigate(sec.id)}
          >
            {sec.label}
          </button>
        ))}
      </nav>

      <div className="gs-nav__right">
        <button
          type="button"
          className="gs-nav__sound"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
        >
          {isMuted ? 'SOUND OFF' : 'SOUND ON'}
        </button>
      </div>
    </header>
  );
};

export default ExhibitionNavigation;
