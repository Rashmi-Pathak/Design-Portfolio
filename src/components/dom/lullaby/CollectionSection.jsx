import { forwardRef } from 'react';

/**
 * CollectionSection
 * Scroll-interval marker for each of the seven Lullaby textile collections.
 * Height scales dynamically from the number of prints in the collection
 * (e.g., 5 prints -> 540vh, 6 prints -> 625vh).
 */
const CollectionSection = forwardRef(({ collection }, ref) => {
  const heightVh = Math.round(collection.prints.length * 38 + 48);

  return (
    <section
      ref={ref}
      id={`lullaby-${collection.id}`}
      className="lullaby-collection-track"
      style={{ height: `${heightVh}vh` }}
      aria-label={`Collection ${collection.num}: ${collection.title}`}
    />
  );
});

CollectionSection.displayName = 'CollectionSection';

export default CollectionSection;
