import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import dsoData from '../data/dsoData';
import { constellationStudyData } from '../data/planetData';

/**
 * DeepSkyCatalogue — collapsible right-side panel displaying
 * verified Deep Sky Object data and NASA imagery for a
 * selected constellation.
 *
 * Props:
 *   constellationId — ID matching constellationStudyData
 *   onClose — callback to close the panel
 */
export default function DeepSkyCatalogue({ constellationId, onClose }) {
  const panelRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const constellation = constellationStudyData.find(c => c.id === constellationId);
  const objects = dsoData[constellationId] || [];
  const selectedObject = objects[selectedIndex] || null;

  // Reset selection when constellation changes
  useEffect(() => {
    setSelectedIndex(0);
    setImageLoaded(false);
    setImageError(false);
    setDropdownOpen(false);
  }, [constellationId]);

  // Reset image state when selected object changes
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [selectedIndex]);

  // GSAP entrance animation
  useEffect(() => {
    if (panelRef.current && constellation) {
      gsap.fromTo(panelRef.current,
        { opacity: 0, x: 60, scale: 0.97 },
        { opacity: 1, x: 0, scale: 1, duration: 0.65, ease: 'power3.out', delay: 0.15 }
      );

      const children = panelRef.current.querySelectorAll('.dsc-animate');
      gsap.fromTo(children,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out', delay: 0.4 }
      );
    }
  }, [constellationId, constellation]);

  if (!constellation || objects.length === 0) return null;

  const handleClose = () => {
    if (panelRef.current) {
      gsap.to(panelRef.current, {
        opacity: 0, x: 60, scale: 0.97,
        duration: 0.35, ease: 'power2.in',
        onComplete: onClose,
      });
    } else {
      onClose();
    }
  };

  const handleSelectObject = (index) => {
    setSelectedIndex(index);
    setDropdownOpen(false);
  };

  return (
    <div
      ref={panelRef}
      className="dsc-panel glass-strong"
      id="deep-sky-catalogue-panel"
      style={{ opacity: 0 }}
    >
      {/* Close button */}
      <button className="info-close-btn" onClick={handleClose} aria-label="Close Deep Sky Catalogue">
        ✕
      </button>

      {/* Header */}
      <div className="dsc-header dsc-animate">
        <div className="dsc-type-label">Deep Sky Catalogue</div>
        <h2 className="dsc-title">{constellation.name}</h2>
        <div className="dsc-object-count">{objects.length} catalogued object{objects.length !== 1 ? 's' : ''}</div>
      </div>

      <div className="info-divider dsc-animate" />

      {/* Object Selector Dropdown */}
      <div className="dsc-selector dsc-animate">
        <div className="dsc-selector-label">Select Object</div>
        <div className="dsc-dropdown-wrapper">
          <button
            className={`dsc-dropdown-trigger ${dropdownOpen ? 'open' : ''}`}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            id="dsc-object-selector"
          >
            <span className="dsc-dropdown-text">
              <span className="dsc-dropdown-name">{selectedObject.name}</span>
              <span className="dsc-dropdown-catalog">{selectedObject.catalogId}</span>
            </span>
            <svg
              className="dsc-dropdown-chevron"
              width="12" height="12" viewBox="0 0 12 12" fill="none"
            >
              <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="dsc-dropdown-menu glass-strong">
              {objects.map((obj, i) => (
                <button
                  key={obj.catalogId}
                  className={`dsc-dropdown-item ${i === selectedIndex ? 'active' : ''}`}
                  onClick={() => handleSelectObject(i)}
                  id={`dsc-option-${obj.catalogId}`}
                >
                  <span className="dsc-dropdown-item-name">{obj.name}</span>
                  <span className="dsc-dropdown-item-catalog">{obj.catalogId}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Object Card */}
      {selectedObject && (
        <div className="dsc-object-card dsc-animate">
          {/* Object title + type */}
          <div className="dsc-object-header">
            <div className="dsc-object-name">{selectedObject.name}</div>
            <div className="dsc-object-type-badge">{selectedObject.type}</div>
          </div>

          {/* Data grid */}
          <div className="dsc-data-grid">
            <div className="dsc-data-cell">
              <div className="dsc-data-value">{selectedObject.magnitude}</div>
              <div className="dsc-data-label">Magnitude</div>
            </div>
            <div className="dsc-data-cell">
              <div className="dsc-data-value dsc-data-value-sm">{selectedObject.distance}</div>
              <div className="dsc-data-label">Distance</div>
            </div>
            <div className="dsc-data-cell">
              <div className="dsc-data-value dsc-data-value-sm">{selectedObject.ra}</div>
              <div className="dsc-data-label">Right Ascension</div>
            </div>
            <div className="dsc-data-cell">
              <div className="dsc-data-value dsc-data-value-sm">{selectedObject.dec}</div>
              <div className="dsc-data-label">Declination</div>
            </div>
          </div>

          {/* Image container */}
          <div className="dsc-image-section">
            <div className={`dsc-image-container ${imageLoaded ? 'loaded' : ''}`}>
              {!imageLoaded && !imageError && (
                <div className="dsc-image-skeleton">
                  <div className="dsc-skeleton-shimmer" />
                </div>
              )}
              {imageError ? (
                <div className="dsc-image-fallback">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  <span>Image unavailable</span>
                </div>
              ) : (
                <img
                  src={selectedObject.imageUrl}
                  alt={selectedObject.name}
                  className="dsc-image"
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                  loading="lazy"
                />
              )}
            </div>
            <div className="dsc-credit">{selectedObject.imageCredit}</div>
          </div>

          {/* Description */}
          <div className="dsc-description">
            <div className="dsc-description-label">Overview</div>
            <p className="dsc-description-text">{selectedObject.description}</p>
          </div>

          {/* Size info if available */}
          {selectedObject.size && (
            <div className="dsc-size-badge">
              <span className="dsc-size-label">Angular Size</span>
              <span className="dsc-size-value">{selectedObject.size}</span>
            </div>
          )}
        </div>
      )}

      {/* Subtle accent bar */}
      <div className="dsc-animate" style={{
        width: '32px',
        height: '1.5px',
        borderRadius: '1px',
        background: 'linear-gradient(90deg, var(--color-accent-teal), transparent)',
        marginTop: '16px',
        opacity: 0.4,
      }} />
    </div>
  );
}
