import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { constellationStudyData } from '../data/planetData';

/**
 * ConstellationInfoPanel — right-side glassmorphic panel for selected constellations.
 * Displays mythology, key stars, distance range, and best observation season.
 * Uses GSAP transitions matching the Planet InfoPanel style.
 */
export default function ConstellationInfoPanel({ constellationId, onClose }) {
  const panelRef = useRef(null);
  const constellation = constellationStudyData.find(c => c.id === constellationId);

  useEffect(() => {
    if (panelRef.current && constellation) {
      gsap.fromTo(panelRef.current,
        { opacity: 0, x: 60, scale: 0.95 },
        { opacity: 1, x: 0, scale: 1, duration: 0.7, ease: 'power3.out', delay: 0.3 }
      );
      const children = panelRef.current.querySelectorAll('.cinfo-animate');
      gsap.fromTo(children,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', delay: 0.6 }
      );
    }
  }, [constellationId, constellation]);

  if (!constellation) return null;

  const handleClose = () => {
    if (panelRef.current) {
      gsap.to(panelRef.current, {
        opacity: 0, x: 60, scale: 0.95,
        duration: 0.4, ease: 'power2.in',
        onComplete: onClose,
      });
    } else {
      onClose();
    }
  };

  return (
    <div ref={panelRef} className="constellation-info-panel glass-strong" id="constellation-info-panel" style={{ opacity: 0 }}>
      <button className="info-close-btn" onClick={handleClose} aria-label="Close panel">✕</button>

      <div className="cinfo-header cinfo-animate">
        <div className="cinfo-type">Constellation</div>
        <h1 className="cinfo-name">{constellation.name}</h1>
        <div className="cinfo-subtitle">{constellation.subtitle}</div>
      </div>

      <div className="info-divider cinfo-animate" />

      {/* Key Stats Grid */}
      <div className="info-stat-grid cinfo-animate">
        <div className="info-stat-card">
          <div className="info-stat-number">{constellation.stars.length}</div>
          <div className="info-stat-label">Primary Stars</div>
        </div>
        <div className="info-stat-card">
          <div className="info-stat-number" style={{ fontSize: '0.85rem' }}>{constellation.distanceRange}</div>
          <div className="info-stat-label">Distance Range</div>
        </div>
      </div>

      {/* Best Season */}
      <div className="cinfo-season cinfo-animate">
        <span className="cinfo-season-icon">🌙</span>
        <span>Best viewed: {constellation.bestSeason}</span>
      </div>

      {/* Star List */}
      <div className="cinfo-section cinfo-animate">
        <div className="info-section-label">Key Stars</div>
        <div className="cinfo-star-list">
          {constellation.stars.map((star, i) => (
            <div key={i} className="cinfo-star-item">
              <span className="cinfo-star-dot" style={{ backgroundColor: star.color }} />
              <span className="cinfo-star-name">{star.name}</span>
              <span className="cinfo-star-mag">mag {star.magnitude.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mythology */}
      <div className="cinfo-section cinfo-animate">
        <div className="info-section-label">Mythology</div>
        <div className="info-section-value">{constellation.mythology}</div>
      </div>

      {/* Accent bar */}
      <div className="cinfo-animate" style={{
        width: '40px',
        height: '2px',
        borderRadius: '1px',
        background: 'linear-gradient(90deg, var(--color-accent-lavender), transparent)',
        marginTop: '12px',
        opacity: 0.6,
      }} />
    </div>
  );
}
