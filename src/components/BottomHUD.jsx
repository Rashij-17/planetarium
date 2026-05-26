/**
 * BottomHUD — minimal status bar with system state indicators.
 * Shows tracking mode, constellation state, and simulation status.
 */
export default function BottomHUD({
  selectedPlanet,
  showConstellations,
  activeConstellation,
  isSimulating,
  simSpeed,
}) {
  return (
    <div className="bottom-hud glass" id="bottom-hud">
      <span className="hud-indicator" />
      <span className="hud-text">Systems Online</span>
      <span className="hud-separator" />
      <span className="hud-text">
        {selectedPlanet
          ? `Tracking · ${selectedPlanet.toUpperCase()}`
          : activeConstellation
            ? `Studying · ${activeConstellation.toUpperCase().replace('_', ' ')}`
            : 'Overview Mode'}
      </span>
      <span className="hud-separator" />
      <span className="hud-text">
        {showConstellations ? 'Constellations · On' : 'Constellations · Off'}
      </span>
      <span className="hud-separator" />
      <span className="hud-text">
        {isSimulating ? `Sim · ${simSpeed}×` : 'Sim · Paused'}
      </span>
      <span className="hud-separator" />
      <span className="hud-text">GLSL Shaders</span>
    </div>
  );
}
