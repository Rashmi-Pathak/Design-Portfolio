import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * ImageLightbox
 * Translucent warm parchment modal for inspecting full Neela Circus prints,
 * motifs, patterns, colour studies, and ceramics with Esc + Left/Right keyboard nav.
 */
const ImageLightbox = ({ items = [], currentIndex = 0, isOpen, onClose, onNavigate }) => {
  const closeBtnRef = useRef(null);
  const lastFocusedRef = useRef(null);

  const count = items.length;
  const activeItem = isOpen && count > 0 ? items[currentIndex] || items[0] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    lastFocusedRef.current = document.activeElement;
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === 'ArrowRight' && count > 1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        onNavigate((currentIndex + 1) % count);
      } else if (e.key === 'ArrowLeft' && count > 1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        onNavigate((currentIndex - 1 + count) % count);
      }
    };

    // Capture phase ensures Lightbox consumes Escape before DoorSection exits the room
    window.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      if (lastFocusedRef.current && typeof lastFocusedRef.current.focus === 'function') {
        lastFocusedRef.current.focus();
      }
    };
  }, [isOpen, currentIndex, count, onClose, onNavigate]);

  if (!isOpen || !activeItem) return null;

  const modal = (
    <div
      className="nc-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title || 'Neela Circus Artwork Inspection'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="nc-lightbox__frame">
        <button
          ref={closeBtnRef}
          type="button"
          className="nc-lightbox__close"
          onClick={onClose}
          aria-label="Close enlarged view"
        >
          ×
        </button>

        <div className="nc-lightbox__stage">
          {count > 1 && (
            <button
              type="button"
              className="nc-lightbox__nav nc-lightbox__nav--prev"
              onClick={() => onNavigate((currentIndex - 1 + count) % count)}
              aria-label="Previous image"
            >
              ←
            </button>
          )}

          <figure className="nc-lightbox__figure">
            <img
              key={activeItem.src}
              src={activeItem.src}
              alt={activeItem.alt || activeItem.title || 'Neela Circus textile artwork'}
              className="nc-lightbox__image"
            />
            <figcaption className="nc-lightbox__caption">
              <div className="nc-lightbox__caption-main">
                {activeItem.title && <h3 className="nc-lightbox__title">{activeItem.title}</h3>}
                {(activeItem.subtitle || activeItem.caption || activeItem.note) && (
                  <p className="nc-lightbox__subtitle">
                    {activeItem.subtitle || activeItem.caption || activeItem.note}
                  </p>
                )}
              </div>
              {count > 1 && (
                <span className="nc-lightbox__counter">
                  {String(currentIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              )}
            </figcaption>
          </figure>

          {count > 1 && (
            <button
              type="button"
              className="nc-lightbox__nav nc-lightbox__nav--next"
              onClick={() => onNavigate((currentIndex + 1) % count)}
              aria-label="Next image"
            >
              →
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};

export default ImageLightbox;
