import { useState, useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';

/**
 * TimeControlHUD — glassmorphic top-center control bar.
 * - Play/Pause toggle with micro-animation
 * - Interactive Date Slider (12 months)
 * - Current Date readout
 * - Simulation Speed multiplier selector
 */

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const SPEED_OPTIONS = [0.5, 1, 2, 5, 10];

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function TimeControlHUD({
  isSimulating,
  onToggleSimulation,
  simSpeed,
  onSpeedChange,
  currentDate,
  onDateChange,
}) {
  const hudRef = useRef(null);
  const playBtnRef = useRef(null);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  useEffect(() => {
    if (hudRef.current) {
      gsap.fromTo(hudRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 1.2 }
      );
    }
  }, []);

  const handlePlayPause = useCallback(() => {
    if (playBtnRef.current) {
      gsap.fromTo(playBtnRef.current,
        { scale: 0.85 },
        { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.4)' }
      );
    }
    onToggleSimulation();
  }, [onToggleSimulation]);

  const handleSliderChange = useCallback((e) => {
    const dayOfYear = parseInt(e.target.value, 10);
    const year = currentDate.getFullYear();
    const newDate = new Date(year, 0, dayOfYear);
    onDateChange(newDate);
  }, [currentDate, onDateChange]);

  const dayOfYear = getDayOfYear(currentDate);
  const maxDay = (currentDate.getFullYear() % 4 === 0) ? 366 : 365;

  return (
    <div
      ref={hudRef}
      className="time-control-hud glass"
      id="time-control-hud"
      style={{ opacity: 0 }}
    >
      {/* Play/Pause Button */}
      <button
        ref={playBtnRef}
        className={`time-play-btn ${isSimulating ? 'playing' : 'paused'}`}
        onClick={handlePlayPause}
        id="time-play-btn"
        aria-label={isSimulating ? 'Pause simulation' : 'Play simulation'}
      >
        {isSimulating ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" />
            <rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 1.5L12 7L3 12.5V1.5Z" fill="currentColor" />
          </svg>
        )}
      </button>

      {/* Date Slider */}
      <div className="time-slider-container">
        <input
          type="range"
          min="1"
          max={maxDay}
          value={dayOfYear}
          onChange={handleSliderChange}
          className="time-slider"
          id="time-date-slider"
        />
        <div className="time-slider-months">
          {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => (
            <span key={i} className="time-month-tick">{m}</span>
          ))}
        </div>
      </div>

      {/* Date Readout */}
      <div className="time-date-readout" id="time-date-readout">
        {formatDate(currentDate)}
      </div>

      {/* Speed Selector */}
      <div className="time-speed-container">
        <button
          className="time-speed-btn"
          onClick={() => setShowSpeedMenu(prev => !prev)}
          id="time-speed-btn"
        >
          {simSpeed}×
        </button>
        {showSpeedMenu && (
          <div className="time-speed-menu glass-strong">
            {SPEED_OPTIONS.map(speed => (
              <button
                key={speed}
                className={`time-speed-option ${simSpeed === speed ? 'active' : ''}`}
                onClick={() => { onSpeedChange(speed); setShowSpeedMenu(false); }}
              >
                {speed}×
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
