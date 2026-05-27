import { Canvas } from '@react-three/fiber';
import { Stars, OrbitControls } from '@react-three/drei';
import { Suspense } from 'react';
import SolarSystem from './SolarSystem';
import CameraController from './CameraController';
import ConstellationLines from './ConstellationLines';
import Polaris from './Polaris';

/**
 * Scene — R3F Canvas with:
 * - Shadow rendering enabled (shadows prop on Canvas)
 * - Pure black (#000000) background
 * - Procedural starfield
 * - Toggleable real constellations with active highlight
 * - Orbit controls with auto-rotate
 * - Simulation time props pass-through to SolarSystem
 */
export default function Scene({
  selectedPlanet,
  onPlanetClick,
  showConstellations,
  activeConstellation,
  simTime,
  simSpeed,
  isSimulating,
}) {
  return (
    <div className="canvas-container">
      <Canvas
        shadows
        camera={{ position: [0, 35, 55], fov: 50, near: 0.1, far: 1000 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        {/* Pure deep space black */}
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 100, 220]} />

        <Suspense fallback={null}>
          {/* Very dim ambient — sun is the primary light source */}
          <ambientLight intensity={0.04} />

          {/* Procedural starfield */}
          <Stars
            radius={160}
            depth={80}
            count={7000}
            factor={4.5}
            saturation={0.1}
            fade
            speed={0.3}
          />

          {/* Polaris — fixed celestial north reference */}
          <Polaris />

          {/* Constellation lines (toggle-able, with active highlight) */}
          <ConstellationLines
            visible={showConstellations}
            activeConstellation={activeConstellation}
          />

          {/* Solar system bodies */}
          <SolarSystem
            selectedPlanet={selectedPlanet}
            onPlanetClick={onPlanetClick}
            simTime={simTime}
            simSpeed={simSpeed}
            isSimulating={isSimulating}
          />

          {/* Camera fly-to controller */}
          <CameraController
            selectedPlanet={selectedPlanet}
            activeConstellation={activeConstellation}
          />

          {/* Orbit controls — disabled auto-rotate when planet is focused */}
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={10}
            maxDistance={130}
            autoRotate={!selectedPlanet && !activeConstellation}
            autoRotateSpeed={0.12}
            enableDamping
            dampingFactor={0.05}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
