import { useEffect } from 'react';
import { createPortal } from 'react-dom';

/**
 * ImageLightbox
 * Warm dark-and-gold full-screen lightbox for inspecting uncropped
 * Beyond Red artwork with keyboard and button navigation.
 */
const ImageLightbox = ({ open, items = [], index = 0, onClose, onChangeIndex }) => {
  const total = items.length;
  const activeItem = total > 0 ? items[Math.max(0, Math.min(index, total - 1))] : null;

  useEffect(() => {
    if (!open || total === 0) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      } else if (e.key === 'ArrowRight' && total > 1) {
        onChangeIndex?.((index + 1) % total);
      } else if (e.key === 'ArrowLeft' && total > 1) {
        onChangeIndex?.((index - 1 + total) % total);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, total, index, onClose, onChangeIndex]);

  if (!open || !activeItem || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="br-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title || 'Beyond Red Artwork Inspection'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="br-lightbox__frame">
        <button
          type="button"
          className="br-lightbox__close"
          onClick={onClose}
          aria-label="Close lightbox"
        >
          ×
        </button>

        <div className="br-lightbox__stage">
          {total > 1 && (
            <button
              type="button"
              className="br-lightbox__nav"
              onClick={() => onChangeIndex?.((index - 1 + total) % total)}
              aria-label="Previous artwork"
            >
              ←
            </button>
          )}

          <figure className={`br-lightbox__figure ${activeItem.description ? 'has-story' : ''}`}>
            <div className="br-lightbox__media">
              <img
                src={activeItem.src}
                alt={activeItem.title || 'Beyond Red artwork'}
                className="br-lightbox__image"
              />
            </div>
            <figcaption className="br-lightbox__caption">
              <div className="br-lightbox__copy">
                {(activeItem.num || activeItem.medium) && (
                  <p className="br-lightbox__eyebrow">
                    {activeItem.num ? `ARTWORK ${activeItem.num}` : ''}
                    {activeItem.num && activeItem.medium ? ' · ' : ''}
                    {activeItem.medium || ''}
                  </p>
                )}
                {activeItem.title && <h3 className="br-lightbox__title">{activeItem.title}</h3>}
                {(activeItem.description || activeItem.caption || activeItem.subtitle) && (
                  <p className="br-lightbox__subtitle">
                    {activeItem.description || activeItem.caption || activeItem.subtitle}
                  </p>
                )}
              </div>
              {total > 1 && (
                <span className="br-lightbox__counter">
                  {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              )}
            </figcaption>
          </figure>

          {total > 1 && (
            <button
              type="button"
              className="br-lightbox__nav"
              onClick={() => onChangeIndex?.((index + 1) % total)}
              aria-label="Next artwork"
            >
              →
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ImageLightbox;
