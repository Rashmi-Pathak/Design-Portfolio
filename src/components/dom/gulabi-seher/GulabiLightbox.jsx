import { useEffect } from 'react';

/**
 * GulabiLightbox — Full-size inspection modal for all 23 process photos & 12 swatches.
 */
const GulabiLightbox = ({ items, index, onClose, onNavigate }) => {
  const item = items?.[index];

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onNavigate((index - 1 + items.length) % items.length);
      else if (e.key === 'ArrowRight') onNavigate((index + 1) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, index, items, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div
      className="gs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || 'Photograph detail'}
      onClick={onClose}
    >
      <div className="gs-lightbox__inner" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="gs-lightbox__close"
          onClick={onClose}
          aria-label="Close photograph"
        >
          ✕
        </button>

        <div className="gs-lightbox__media">
          <img src={item.src} alt={item.title || `Photograph ${index + 1}`} />
        </div>

        <div className="gs-lightbox__footer">
          <button
            type="button"
            className="gs-pill-btn"
            onClick={() => onNavigate((index - 1 + items.length) % items.length)}
          >
            ← Prev
          </button>

          <div className="gs-lightbox__meta">
            <span className="gs-lightbox__count">
              {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <h3 className="gs-lightbox__title">{item.title}</h3>
            {item.description && <p className="gs-lightbox__desc">{item.description}</p>}
          </div>

          <button
            type="button"
            className="gs-pill-btn"
            onClick={() => onNavigate((index + 1) % items.length)}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};

export default GulabiLightbox;
