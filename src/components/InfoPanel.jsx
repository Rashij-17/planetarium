import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import planetData from '../data/planetData';

/**
 * InfoPanel — glassmorphic data overlay with three slideable tabs:
 * 1. Overview — physical stats, diameter, day length, moons, uncommon fact
 * 2. Atmosphere & Gravity — real gravity, chemical profiles, atmospheric layers
 * 3. Water & Habitability — liquid water search, oceans, alien life consensus
 *
 * Uses GSAP entrance/exit animations.
 */

const TAB_LABELS = ['Overview', 'Atmosphere', 'Water & Life'];

export default function InfoPanel({ planetId, onClose }) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const [activeTab, setActiveTab] = useState(0);
  const planet = planetData.find(p => p.id === planetId);

  useEffect(() => {
    setActiveTab(0); // Reset to Overview on planet change
    if (panelRef.current && planet) {
      gsap.fromTo(panelRef.current,
        { opacity: 0, x: 60, scale: 0.95 },
        { opacity: 1, x: 0, scale: 1, duration: 0.7, ease: 'power3.out', delay: 0.5 }
      );
      const children = panelRef.current.querySelectorAll('.info-animate');
      gsap.fromTo(children,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', delay: 0.8 }
      );
    }
  }, [planetId, planet]);

  // Animate tab content transitions
  useEffect(() => {
    if (contentRef.current) {
      gsap.fromTo(contentRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
      );
    }
  }, [activeTab]);

  if (!planet) return null;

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
    <div ref={panelRef} className="info-panel glass-strong" id="info-panel" style={{ opacity: 0 }}>
      <button className="info-close-btn" onClick={handleClose} id="info-close-btn" aria-label="Close panel">
        ✕
      </button>

      <div className="info-panel-header info-animate">
        <div className="info-planet-type">{planet.type}</div>
        <h1 className="info-planet-name" style={{
          backgroundImage: `linear-gradient(135deg, #e8e4df, ${planet.color})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          {planet.name}
        </h1>
      </div>

      {/* Tab bar */}
      <div className="info-tab-bar info-animate">
        {TAB_LABELS.map((label, i) => (
          <button
            key={i}
            className={`info-tab ${activeTab === i ? 'active' : ''}`}
            onClick={() => setActiveTab(i)}
            id={`info-tab-${i}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="info-divider info-animate" />

      {/* Tab Content */}
      <div ref={contentRef} className="info-tab-content">
        {activeTab === 0 && <OverviewTab planet={planet} />}
        {activeTab === 1 && <AtmosphereTab planet={planet} />}
        {activeTab === 2 && <WaterLifeTab planet={planet} />}
      </div>

      {/* Atmosphere shader badge */}
      {planet.atmosphereShader && (
        <div className="info-shader-badge info-animate">
          <span className="shader-dot" style={{
            background: `rgb(${planet.atmosphereShader.color.map(c => Math.round(c * 255)).join(',')})`
          }} />
          <span>GLSL Atmosphere Active</span>
        </div>
      )}

      {/* Accent bar */}
      <div className="info-animate" style={{
        width: '40px',
        height: '2px',
        borderRadius: '1px',
        background: `linear-gradient(90deg, ${planet.color}, transparent)`,
        marginTop: '12px',
        opacity: 0.6,
      }} />
    </div>
  );
}

/* ===== Tab Sub-Components ===== */

function OverviewTab({ planet }) {
  return (
    <>
      {/* Stats grid */}
      {planet.stats && (
        <div className="info-stat-grid">
          {Object.entries(planet.stats).map(([key, value]) => (
            <div className="info-stat-card" key={key}>
              <div className="info-stat-number">{value}</div>
              <div className="info-stat-label">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
            </div>
          ))}
        </div>
      )}

      {/* Axial Tilt */}
      {planet.tiltDegrees != null && (
        <div className="info-section">
          <div className="info-section-label">Axial Tilt</div>
          <div className="info-tilt-display">
            <div className="info-tilt-value">{planet.tiltDegrees}°</div>
            <div className="info-tilt-bar">
              <div
                className="info-tilt-indicator"
                style={{
                  transform: `rotate(${Math.min(planet.tiltDegrees, 180)}deg)`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Revolution Period */}
      {planet.revolutionPeriod && (
        <div className="info-section">
          <div className="info-section-label">Orbital Period</div>
          <div className="info-section-value">
            {planet.revolutionPeriod < 365
              ? `${planet.revolutionPeriod.toFixed(1)} Earth days`
              : `${(planet.revolutionPeriod / 365.25).toFixed(2)} Earth years (${planet.revolutionPeriod.toFixed(0)} days)`}
          </div>
        </div>
      )}

      {/* Key Fact */}
      <div className="info-section">
        <div className="info-section-label">Uncommon Fact</div>
        <div className="info-section-value">{planet.fact}</div>
      </div>
    </>
  );
}

function AtmosphereTab({ planet }) {
  return (
    <>
      {/* Gravity */}
      {planet.gravity && (
        <div className="info-section">
          <div className="info-section-label">Surface Gravity</div>
          <div className="info-gravity-value">{planet.gravity}</div>
        </div>
      )}

      {/* Atmosphere composition table */}
      {planet.atmosphereDetailed?.composition && (
        <div className="info-section">
          <div className="info-section-label">Atmospheric Composition</div>
          <div className="info-composition-table">
            {planet.atmosphereDetailed.composition.map((item, i) => (
              <div key={i} className="info-composition-row">
                <span className="info-comp-element">{item.element}</span>
                <div className="info-comp-bar-bg">
                  <div
                    className="info-comp-bar"
                    style={{ width: `${Math.min(item.percent, 100)}%` }}
                  />
                </div>
                <span className="info-comp-percent">
                  {item.percent < 0.01 ? '<0.01%' : item.percent < 1 ? `${item.percent.toFixed(3)}%` : `${item.percent.toFixed(1)}%`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weather */}
      {planet.atmosphereDetailed?.weather && (
        <div className="info-section">
          <div className="info-section-label">Weather & Dynamics</div>
          <div className="info-section-value">{planet.atmosphereDetailed.weather}</div>
        </div>
      )}

      {/* General atmosphere */}
      <div className="info-section">
        <div className="info-section-label">Overview</div>
        <div className="info-section-value">{planet.atmosphere}</div>
      </div>
    </>
  );
}

function WaterLifeTab({ planet }) {
  return (
    <>
      {/* Water */}
      {planet.water && (
        <div className="info-section">
          <div className="info-section-label">Water & Oceans</div>
          <div className="info-section-value">{planet.water}</div>
        </div>
      )}

      {/* Life */}
      {planet.life && (
        <div className="info-section">
          <div className="info-section-label">Habitability & Life Search</div>
          <div className="info-section-value">{planet.life}</div>
        </div>
      )}
    </>
  );
}
