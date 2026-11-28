/**
 * CushionFlipAnimation
 * Pure deterministic scroll -> 3D cushion state math for any collection of N prints.
 *
 * Within a single collection's local scroll progress [0..1]:
 *   - [0.00 .. 0.76]: Print Exploration Phase
 *       N prints separated by (N - 1) 180-degree flips.
 *       Texture switches at the exact 90-degree edge-on midpoint of each flip.
 *   - [0.76 .. 1.00]: Collection Finale (360-degree Transition)
 *       0.76 .. 0.80: Brief pause on final print.
 *       0.80 .. 1.00: Complete 360-degree rotation + subtle scale-down & bridge motion,
 *                     fading out current collection text and revealing the next collection
 *                     as the cushion completes its full rotation.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function computeCollectionCushionState({
  collectionIndex,
  localProgress,
  printsCount,
  isLastCollection,
  reducedMotion = false,
}) {
  const p = clamp01(localProgress);
  const count = Math.max(1, printsCount);
  const exploreEnd = 0.76;
  const pauseEnd = 0.81;

  // 1. Print exploration phase [0 .. 0.76]
  if (p <= exploreEnd) {
    const ep = clamp01(p / exploreEnd);
    // Give each print a hold plateau + smooth 180-degree flip into the next print
    const segmentSize = 1 / count;
    const rawIdx = Math.min(count - 1, Math.floor(ep / segmentSize));
    const segT = clamp01((ep - rawIdx * segmentSize) / segmentSize);

    // Hold on the current print for the first 48% of its segment, then flip 180 deg
    const flipStart = 0.48;
    let flipProgress = 0;
    if (rawIdx < count - 1 && segT > flipStart) {
      flipProgress = easeInOutCubic((segT - flipStart) / (1 - flipStart));
    }

    // Switch texture at the exact edge-on midpoint (flipProgress >= 0.5)
    const displayPrintIndex =
      rawIdx < count - 1 && flipProgress >= 0.5 ? rawIdx + 1 : rawIdx;

    const rotationY = reducedMotion ? 0 : (rawIdx + flipProgress) * Math.PI;

    return {
      phase: 'explore',
      displayCollectionIndex: collectionIndex,
      displayPrintIndex,
      rotationY,
      scale: 1,
      offsetX: 0,
      textOpacity: 1,
      transitionBlend: 0,
      isClosing: false,
    };
  }

  // 2. Brief pause on the final print [0.76 .. 0.81]
  if (p <= pauseEnd) {
    const finalRot = reducedMotion ? 0 : (count - 1) * Math.PI;
    return {
      phase: 'pause',
      displayCollectionIndex: collectionIndex,
      displayPrintIndex: count - 1,
      rotationY: finalRot,
      scale: 1,
      offsetX: 0,
      textOpacity: 1,
      transitionBlend: 0,
      isClosing: false,
    };
  }

  // 3. Collection Finale: 360-degree Transition [0.81 .. 1.00]
  const tp = clamp01((p - pauseEnd) / (1 - pauseEnd));
  const easedTp = easeInOutCubic(tp);
  const baseRot = reducedMotion ? 0 : (count - 1) * Math.PI;
  const rotationY = reducedMotion ? 0 : baseRot + easedTp * Math.PI * 2;

  // Subtle scale-down during the 360 bridge, returning to full scale as next arrives
  const arc = Math.sin(tp * Math.PI);
  const scale = 1 - arc * 0.16;
  const offsetX = -arc * 0.42;

  // Fade out current collection text in first half; fade in next in second half
  const textOpacity =
    tp < 0.45
      ? 1 - clamp01(tp / 0.42)
      : tp > 0.58
      ? clamp01((tp - 0.58) / 0.36)
      : 0;

  // Switch to the first print of the next collection at the 180-deg midpoint of the 360 spin
  const switchedToNext = tp >= 0.5 && !isLastCollection;

  return {
    phase: 'transition',
    displayCollectionIndex: switchedToNext ? collectionIndex + 1 : collectionIndex,
    displayPrintIndex: switchedToNext ? 0 : count - 1,
    rotationY,
    scale,
    offsetX,
    textOpacity,
    transitionBlend: easedTp,
    isClosing: isLastCollection && tp >= 0.5,
  };
}
