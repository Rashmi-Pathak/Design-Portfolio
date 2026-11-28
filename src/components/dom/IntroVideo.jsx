import React, { useState, useEffect, useRef } from 'react';

/**
 * IntroVideo Component — Replaces the old paper tear preloader.
 * 
 * 5-second fullscreen introductory loading video for Surabhi Chaudhary's Portfolio.
 * Autoplays muted, fills viewport, and after 5 seconds fades out smoothly
 * to reveal the 3D entrance.
 */
const IntroVideo = ({ onComplete }) => {
  const [fading, setFading] = useState(false);
  const videoRef = useRef(null);
  const completedRef = useRef(false);

  const handleFinish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setFading(true);
    setTimeout(() => {
      onComplete?.();
    }, 700);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.playsInline = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('[IntroVideo] Autoplay note:', err);
        });
      }
    }

    // Exactly 5 seconds duration
    const timer = setTimeout(() => {
      handleFinish();
    }, 5000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 999999,
        backgroundColor: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
        pointerEvents: fading ? 'none' : 'auto',
        overflow: 'hidden'
      }}
    >
      <video
        ref={videoRef}
        src="/assets/videos/intro_loading.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={handleFinish}
        onError={handleFinish}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          backgroundColor: '#ffffff'
        }}
      />

      {/* Elegant Skip Button */}
      <button
        onClick={handleFinish}
        style={{
          position: 'absolute',
          bottom: '30px',
          right: '32px',
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(0, 0, 0, 0.12)',
          borderRadius: '24px',
          padding: '10px 22px',
          fontFamily: "'Inter', sans-serif",
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '1.2px',
          textTransform: 'uppercase',
          color: '#333333',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = '#000';
          e.currentTarget.style.background = '#ffffff';
          e.currentTarget.style.transform = 'translateY(-1px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = '#333333';
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.9)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        Skip Intro &rarr;
      </button>
    </div>
  );
};

export default IntroVideo;
