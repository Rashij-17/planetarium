import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import planetData from '../data/planetData';
import { constellationStudyData } from '../data/planetData';

/**
 * Sidebar — navigation with two tabs:
 * - Planets: planet list with colored dots
 * - Constellations: constellation list with selection
 * - GSAP staggered entrance
 * - Muted teal/mint/lavender accent palette
 */
export default function Sidebar({
  selectedPlanet,
  onPlanetClick,
  showConstellations,
  onToggleConstellations,
  activeConstellation,
  onConstellationSelect,
}) {
  const navRef = useRef(null);
  const [activeTab, setActiveTab] = useState('planets');

  useEffect(() => {
    if (navRef.current) {
      const items = navRef.current.querySelectorAll('.planet-nav-item, .constellation-nav-item');
      gsap.fromTo(items,
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', delay: 0.8 }
      );
    }
  }, [activeTab]);

  return (
    <nav className="sidebar" id="sidebar-nav">
      <div className="sidebar-logo">Planetarium</div>
      <div className="sidebar-subtitle">Solar System Explorer</div>

      {/* Tab Switcher */}
      <div className="sidebar-tabs">
        <button
          className={`sidebar-tab ${activeTab === 'planets' ? 'active' : ''}`}
          onClick={() => setActiveTab('planets')}
          id="tab-planets"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1" fill="none" />
            <circle cx="6" cy="6" r="2" fill="currentColor" />
          </svg>
          <span>Planets</span>
        </button>
        <button
          className={`sidebar-tab ${activeTab === 'constellations' ? 'active' : ''}`}
          onClick={() => setActiveTab('constellations')}
          id="tab-constellations"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="2" cy="3" r="1" fill="currentColor" />
            <circle cx="6" cy="1" r="1" fill="currentColor" />
            <circle cx="10" cy="4" r="1" fill="currentColor" />
            <circle cx="4" cy="8" r="1" fill="currentColor" />
            <line x1="2" y1="3" x2="6" y2="1" stroke="currentColor" strokeWidth="0.5" />
            <line x1="6" y1="1" x2="10" y2="4" stroke="currentColor" strokeWidth="0.5" />
            <line x1="6" y1="1" x2="4" y2="8" stroke="currentColor" strokeWidth="0.5" />
          </svg>
          <span>Constellations</span>
        </button>
      </div>

      <div className="planet-nav" ref={navRef}>
        {activeTab === 'planets' ? (
          /* Planet List */
          <>
            {planetData.map((planet) => (
              <button
                key={planet.id}
                id={`nav-${planet.id}`}
                className={`planet-nav-item ${selectedPlanet === planet.id ? 'active' : ''}`}
                onClick={() => onPlanetClick(planet.id)}
              >
                <span className="planet-nav-dot" style={{ backgroundColor: planet.color }} />
                <span className="planet-nav-name">{planet.name}</span>
                <span className="planet-nav-index">{planet.navIndex}</span>
              </button>
            ))}
          </>
        ) : (
          /* Constellation List */
          <>
            {constellationStudyData.map((constellation) => (
              <button
                key={constellation.id}
                id={`nav-constellation-${constellation.id}`}
                className={`constellation-nav-item ${activeConstellation === constellation.id ? 'active' : ''}`}
                onClick={() => onConstellationSelect(constellation.id)}
              >
                <span className="constellation-nav-icon">✦</span>
                <span className="constellation-nav-info">
                  <span className="constellation-nav-name">{constellation.name}</span>
                  <span className="constellation-nav-subtitle">{constellation.subtitle}</span>
                </span>
                <span className="constellation-nav-stars">{constellation.stars.length} stars</span>
              </button>
            ))}

            {/* Constellation toggle */}
            <div className="sidebar-constellation-toggle">
              <button
                className={`constellation-toggle ${showConstellations ? 'active' : ''}`}
                onClick={onToggleConstellations}
                id="constellation-toggle-btn"
              >
                <span className="toggle-indicator" />
                <span>{showConstellations ? 'Lines Visible' : 'Lines Hidden'}</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Attribution */}
      <div style={{
        marginTop: '16px',
        paddingTop: '16px',
        borderTop: '1px solid rgba(255,255,255,0.04)',
        fontSize: '0.55rem',
        letterSpacing: '0.25em',
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.15)',
      }}>
        R3F · Three.js · GLSL
      </div>
    </nav>
  );
}
