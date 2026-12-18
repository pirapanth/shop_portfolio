import React, { useEffect, useRef, useState } from 'react';
import introVideoSrc from '../assets/video_logo.mp4';

export function IntroVideo({ onComplete }) {
  const videoRef = useRef(null);
  const [fadingOut, setFadingOut] = useState(false);

  const finishIntro = () => {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 600);
  };

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.muted = true;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finishIntro();
      });
    }
  }, []);

  const edgeMask =
    'linear-gradient(to right, transparent 0%, transparent 1.5%, #000 4.5%, #000 95.5%, transparent 98.5%, transparent 100%), linear-gradient(to bottom, transparent 0%, transparent 1.5%, #000 4.5%, #000 95.5%, transparent 98.5%, transparent 100%)';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#F8EBC6] transition-opacity duration-600 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Opening intro animation"
    >
      <video
        ref={videoRef}
        src={introVideoSrc}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finishIntro}
        onError={finishIntro}
        className="block border-0 outline-none bg-[#F8EBC6] object-cover"
        style={{
          width: 'min(88vw, 88vh, 560px)',
          height: 'min(88vw, 88vh, 560px)',
          WebkitMaskImage: edgeMask,
          WebkitMaskComposite: 'source-in',
          maskImage: edgeMask,
          maskComposite: 'intersect',
        }}
      />
    </div>
  );
}
