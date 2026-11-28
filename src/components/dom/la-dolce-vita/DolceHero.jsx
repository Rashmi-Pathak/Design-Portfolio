import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DOLCE_CALLIGRAPHY_PNG, DOLCE_VIDEO_SRC } from './dolceVitaAssets';

gsap.registerPlugin(ScrollTrigger);

const HERO_STAGES = [
  'LA DOLCE VITA',
  'A summer story, woven in prints.',
  'Where colour meets the rhythm of the Italian coast.',
];

const DolceHero = ({ scrollContainerRef, onScrollToShowcase }) => {
  const sectionRef = useRef(null);
  const videoWrapRef = useRef(null);
  const calligraphyRef = useRef(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const scroller = scrollContainerRef?.current;
    const section = sectionRef.current;
    if (!scroller || !section) return undefined;

    const ctx = gsap.context(() => {
      if (calligraphyRef.current) {
        gsap.fromTo(
          calligraphyRef.current,
          { opacity: 0, scale: 0.94, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: 'power3.out', delay: 0.2 }
        );
      }

      ScrollTrigger.create({
        trigger: section,
        scroller,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (videoWrapRef.current) {
            const scale = 1 + p * 0.08;
            const opacity = Math.max(0.2, 1 - Math.max(0, p - 0.58) * 1.9);
            videoWrapRef.current.style.transform = `scale(${scale.toFixed(4)})`;
            videoWrapRef.current.style.opacity = opacity.toFixed(3);
          }
          if (calligraphyRef.current) {
            const liftY = -p * 52;
            const fade = Math.max(0, 1 - p * 1.45);
            calligraphyRef.current.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
            calligraphyRef.current.style.opacity = fade.toFixed(3);
          }

          if (p < 0.28) setStageIndex(0);
          else if (p < 0.6) setStageIndex(1);
          else setStageIndex(2);
        },
      });
    }, section);

    return () => ctx.revert();
  }, [scrollContainerRef]);

  return (
    <section id="ldv-hero" ref={sectionRef} className="ldv-hero">
      <div className="ldv-hero__sticky">
        <div ref={videoWrapRef} className={`ldv-hero__video-wrap ${videoReady ? 'is-ready' : ''}`}>
          <video
            className="ldv-hero__video"
            src={DOLCE_VIDEO_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={() => setVideoReady(true)}
          />
          <div className="ldv-hero__veil" aria-hidden="true" />
        </div>

        <div className="ldv-hero__center">
          <span className="ldv-hero__eyebrow">SURABHI CHAUDHARY · ITALIAN SUMMER COLLECTION</span>

          <div ref={calligraphyRef} className="ldv-hero__calligraphy-wrap">
            <img
              src={DOLCE_CALLIGRAPHY_PNG}
              alt="La Dolce Vita"
              className="ldv-hero__calligraphy"
            />
          </div>

          <p key={stageIndex} className="ldv-hero__stage-copy">
            {HERO_STAGES[stageIndex]}
          </p>
        </div>

        <button
          type="button"
          className="ldv-hero__scroll-btn"
          onClick={onScrollToShowcase}
        >
          <span>SCROLL TO EXPLORE</span>
          <span className="ldv-hero__arrow" aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  );
};

export default DolceHero;
