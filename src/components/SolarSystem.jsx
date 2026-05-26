import { useRef } from 'react';
import planetData from '../data/planetData';
import Planet from './Planet';
import Sun from './Sun';
import OrbitRing from './OrbitRing';

/**
 * SolarSystem — arranges Sun, planets, and orbit rings.
 * Receives simulation time state and passes it to planets for
 * time-based orbital positioning.
 */
export default function SolarSystem({
  selectedPlanet,
  onPlanetClick,
  simTime,
  simSpeed,
  isSimulating,
}) {
  const groupRef = useRef();
  const planets = planetData.filter(p => p.id !== 'sun');
  const sun = planetData.find(p => p.id === 'sun');

  return (
    <group ref={groupRef}>
      <Sun data={sun} onClick={() => onPlanetClick(sun.id)} isSelected={selectedPlanet === sun.id} />
      {planets.map(planet => (
        <group key={planet.id}>
          <OrbitRing radius={planet.orbitRadius} />
          <Planet
            data={planet}
            onClick={() => onPlanetClick(planet.id)}
            isSelected={selectedPlanet === planet.id}
            simTime={simTime}
            simSpeed={simSpeed}
            isSimulating={isSimulating}
          />
        </group>
      ))}
    </group>
  );
}
