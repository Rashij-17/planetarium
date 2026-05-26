import { useState, useCallback } from 'react';
import Scene from './components/Scene';
import Sidebar from './components/Sidebar';
import InfoPanel from './components/InfoPanel';
import BottomHUD from './components/BottomHUD';
import TimeControlHUD from './components/TimeControlHUD';
import ConstellationInfoPanel from './components/ConstellationInfoPanel';
import LoadingScreen from './components/LoadingScreen';

/**
 * App — Root component orchestrating the Planetarium experience.
 * Manages: selected planet, loading state, constellation toggle,
 *          simulation time, play/pause, speed, constellation study mode.
 */
export default function App() {
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showConstellations, setShowConstellations] = useState(true);
  const [activeConstellation, setActiveConstellation] = useState(null);

  // Simulation time state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isSimulating, setIsSimulating] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);

  const handlePlanetClick = useCallback((planetId) => {
    setSelectedPlanet(prev => prev === planetId ? null : planetId);
    setActiveConstellation(null); // Deselect constellation when clicking a planet
  }, []);

  const handleCloseInfo = useCallback(() => {
    setSelectedPlanet(null);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleToggleConstellations = useCallback(() => {
    setShowConstellations(prev => !prev);
  }, []);

  const handleConstellationSelect = useCallback((constellationId) => {
    setActiveConstellation(prev => prev === constellationId ? null : constellationId);
    setSelectedPlanet(null); // Deselect planet when clicking a constellation
  }, []);

  const handleCloseConstellationInfo = useCallback(() => {
    setActiveConstellation(null);
  }, []);

  const handleToggleSimulation = useCallback(() => {
    setIsSimulating(prev => !prev);
  }, []);

  const handleSpeedChange = useCallback((speed) => {
    setSimSpeed(speed);
  }, []);

  const handleDateChange = useCallback((date) => {
    setCurrentDate(date);
  }, []);

  // Compute simulation time as fractional year (0-1)
  const simTime = (() => {
    const start = new Date(currentDate.getFullYear(), 0, 0);
    const diff = currentDate - start;
    const oneYear = 365.25 * 24 * 60 * 60 * 1000;
    return diff / oneYear;
  })();

  return (
    <div className="app-container" id="app-root">
      {isLoading && <LoadingScreen onComplete={handleLoadingComplete} />}

      <Scene
        selectedPlanet={selectedPlanet}
        onPlanetClick={handlePlanetClick}
        showConstellations={showConstellations}
        activeConstellation={activeConstellation}
        simTime={simTime}
        simSpeed={simSpeed}
        isSimulating={isSimulating}
      />

      <div className="ui-overlay">
        <Sidebar
          selectedPlanet={selectedPlanet}
          onPlanetClick={handlePlanetClick}
          showConstellations={showConstellations}
          onToggleConstellations={handleToggleConstellations}
          activeConstellation={activeConstellation}
          onConstellationSelect={handleConstellationSelect}
        />

        {/* Time Control HUD */}
        <TimeControlHUD
          isSimulating={isSimulating}
          onToggleSimulation={handleToggleSimulation}
          simSpeed={simSpeed}
          onSpeedChange={handleSpeedChange}
          currentDate={currentDate}
          onDateChange={handleDateChange}
        />

        {/* Planet Info Panel */}
        {selectedPlanet && (
          <InfoPanel planetId={selectedPlanet} onClose={handleCloseInfo} />
        )}

        {/* Constellation Info Panel */}
        {activeConstellation && (
          <ConstellationInfoPanel
            constellationId={activeConstellation}
            onClose={handleCloseConstellationInfo}
          />
        )}

        <BottomHUD
          selectedPlanet={selectedPlanet}
          showConstellations={showConstellations}
          activeConstellation={activeConstellation}
          isSimulating={isSimulating}
          simSpeed={simSpeed}
        />
      </div>
    </div>
  );
}
