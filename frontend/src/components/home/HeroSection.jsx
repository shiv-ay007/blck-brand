import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Hero3DCoin from './Hero3DCoin';
import './HeroSection.css';

function getHeroVideoSrc() {
  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches) {
    return '/assets/blck-hero-mobile-teal.mp4';
  }
  return '/assets/blck-hero-desktop-teal.mp4';
}

/**
 * Editorial hero with interactive 3D rotating coin in center.
 */
export default function HeroSection() {
  const [videoSrc, setVideoSrc] = useState(getHeroVideoSrc);
  const videoRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 760px)');
    const updateVideoSrc = () => {
      setVideoSrc(
        mediaQuery.matches ? '/assets/blck-hero-mobile-teal.mp4' : '/assets/blck-hero-desktop-teal.mp4'
      );
    };

    updateVideoSrc();
    mediaQuery.addEventListener('change', updateVideoSrc);
    return () => mediaQuery.removeEventListener('change', updateVideoSrc);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    // Enforce iOS Safari / WebKit inline muted autoplay attributes on the real DOM node
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    const attemptPlay = () => {
      if (!video) return;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Will resume automatically on first touch/interaction (e.g. iOS Low Power Mode)
        });
      }
    };

    attemptPlay();

    const unlockOnGesture = () => {
      attemptPlay();
    };

    const handleVisibility = () => {
      if (!document.hidden && video.paused) {
        attemptPlay();
      }
    };

    video.addEventListener('loadedmetadata', attemptPlay);
    video.addEventListener('canplay', attemptPlay);
    window.addEventListener('touchstart', unlockOnGesture, { passive: true, once: true });
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true, once: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      video.removeEventListener('loadedmetadata', attemptPlay);
      video.removeEventListener('canplay', attemptPlay);
      window.removeEventListener('touchstart', unlockOnGesture);
      window.removeEventListener('pointerdown', unlockOnGesture);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [videoSrc]);

  return (
    <section className="minimal-hero" aria-label="BLCK hero section">
      <video
        ref={videoRef}
        key={videoSrc}
        className="minimal-hero__photo"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
      >
        <source src={videoSrc} type="video/mp4" />
      </video>
      <div className="minimal-hero__fade" aria-hidden="true" />

      <div className="minimal-hero__interaction">
        <Hero3DCoin />
      </div>

      <Link className="minimal-hero__shop" to="/shop">
        SHOP NOW <ArrowUpRight size={15} strokeWidth={1.8} />
      </Link>
    </section>
  );
}
