import { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';

interface PreloaderProps {
  ready: boolean;
}

export function Preloader({ ready }: PreloaderProps) {
  const [progress, setProgress] = useState(12);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  // Smoothly advance loading bar while Three.js shaders & geometries compile
  useEffect(() => {
    if (ready) {
      setProgress(100);
      const fadeTimer = setTimeout(() => setFading(true), 220);
      const hideTimer = setTimeout(() => setVisible(false), 720);
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        return Math.min(88, prev + Math.max(2, Math.round((90 - prev) * 0.16)));
      });
    }, 65);

    return () => clearInterval(interval);
  }, [ready]);

  if (!visible) return null;

  return (
    <div
      className={`preloader-overlay ${fading ? 'is-fading' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading 3D portfolio"
    >
      <div className="preloader-box">
        <div className="preloader-head">
          <span className="preloader-monogram">[M]</span>
          <span className="preloader-name">{PROFILE.shortName}</span>
        </div>

        <p className="preloader-sub">INITIALIZING 3D ARCHITECTURE &amp; SHADERS</p>

        <div className="preloader-track">
          <div className="preloader-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="preloader-meta">
          <span>Karachi, Pakistan &middot; AI &amp; Mobile</span>
          <span className="preloader-pct">{String(progress).padStart(2, '0')}%</span>
        </div>
      </div>
    </div>
  );
}
