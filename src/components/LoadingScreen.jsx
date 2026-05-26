import { useState, useEffect } from 'react';
import gsap from 'gsap';

/**
 * LoadingScreen — cinematic intro with animated progress bar.
 */
export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading with smooth progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      // Fade out loading screen
      const timer = setTimeout(() => {
        const el = document.querySelector('.loading-screen');
        if (el) {
          gsap.to(el, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: onComplete
          });
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  return (
    <div className="loading-screen">
      <div className="loading-title">Planetarium</div>
      <div className="loading-bar-container">
        <div
          className="loading-bar"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <div className="loading-status">
        {progress < 30 ? 'Initializing systems...' :
         progress < 60 ? 'Mapping celestial bodies...' :
         progress < 90 ? 'Calibrating orbits...' :
         'Launching...'}
      </div>
    </div>
  );
}
