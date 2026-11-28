/**
 * CollectionTransition
 * Subtle editorial bridge indicator displayed during the 360-degree
 * rotation between one textile collection and the next.
 */
const CollectionTransition = ({ visible, fromNum, toNum, isFinal }) => {
  if (!visible) return null;

  return (
    <div className="lullaby-bridge" aria-hidden="true">
      <span className="lullaby-bridge__line" />
      <span className="lullaby-bridge__label">
        {isFinal
          ? `Completing Collection ${fromNum} · Closing Presentation`
          : `Transitioning · Collection ${fromNum} → ${toNum}`}
      </span>
    </div>
  );
};

export default CollectionTransition;
