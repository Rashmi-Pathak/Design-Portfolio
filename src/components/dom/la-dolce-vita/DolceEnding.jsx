import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DOLCE_VIDEO_SRC } from './dolceVitaAssets';

gsap.registerPlugin(ScrollTrigger);

const DolceEnding = ({ scrollContainerRef, onBackToTop, onExit }) => {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const [revealStage, setRevealStage] = useState(0);

  useEffect(() => {
    const scroller = scrollContainerRef?.current;
    const section = sectionRef.current;
    if (!scroller || !section) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        scroller,
        start: 'top 78%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (contentRef.current) {
            contentRef.current.style.transform = `translate3d(0, ${(-p * 26).toFixed(1)}px, 0)`;
          }
          if (p < 0.22) setRevealStage(1);
          else if (p < 0.45) setRevealStage(2);
          else if (p < 0.7) setRevealStage(3);
          else setRevealStage(4);
        },
      });
    }, section);

    return () => ctx.revert();
  }, [scrollContainerRef]);

  return (
    <section id="ldv-finale" ref={sectionRef} className="ldv-finale">
      <video
        className="ldv-finale__video"
        src={DOLCE_VIDEO_SRC}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
      <div className="ldv-finale__veil" aria-hidden="true" />

      <div ref={contentRef} className="ldv-finale__content">
        <p className="ldv-finale__eyebrow">05 — FINALE</p>
        <h2 className={`ldv-finale__title ${revealStage >= 1 ? 'is-shown' : ''}`}>
          LA DOLCE VITA
        </h2>

        <p className={`ldv-finale__line ldv-finale__line--lead ${revealStage >= 2 ? 'is-shown' : ''}`}>
          A celebration of summer, colour and the art of print.
        </p>
        <p className={`ldv-finale__line ${revealStage >= 3 ? 'is-shown' : ''}`}>
          Every pattern tells a story.
        </p>
        <p className={`ldv-finale__line ${revealStage >= 4 ? 'is-shown' : ''}`}>
          Every detail holds a little piece of summer.
        </p>

        <div className="ldv-finale__actions">
          <button type="button" className="ldv-pill-btn" onClick={onBackToTop}>
            ↑ Back to Top
          </button>
          <button type="button" className="ldv-pill-btn ldv-pill-btn--solid" onClick={onExit}>
            Return to Hallway
          </button>
        </div>
      </div>
    </section>
  );
};

export default DolceEnding;
