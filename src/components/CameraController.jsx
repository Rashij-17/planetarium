import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import planetData from '../data/planetData';
import { constellationStudyData } from '../data/planetData';

/**
 * CameraController — smoothly flies the camera to:
 * 1. Selected planet (tracks orbiting position)
 * 2. Selected constellation (wide-angle view facing the constellation group)
 * 3. Overview (default position)
 * Uses lerp-based interpolation for a cinematic fly-through effect.
 */
export default function CameraController({ selectedPlanet, activeConstellation }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 35, 55));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const isAnimating = useRef(false);
  const prevSelected = useRef(null);
  const prevConstellation = useRef(null);

  // Handle constellation selection
  useEffect(() => {
    if (activeConstellation && activeConstellation !== prevConstellation.current) {
      const constellation = constellationStudyData.find(c => c.id === activeConstellation);
      if (constellation) {
        isAnimating.current = true;
        // Compute centroid of the constellation stars
        let cx = 0, cy = 0, cz = 0;
        constellation.stars.forEach(s => { cx += s.x; cy += s.y; cz += s.z; });
        const n = constellation.stars.length;
        cx /= n; cy /= n; cz /= n;

        // Position camera partway between origin and constellation, looking at it
        const dir = new THREE.Vector3(cx, cy, cz).normalize();
        targetPos.current.copy(dir.multiplyScalar(35));
        targetPos.current.y += 10;
        targetLookAt.current.set(cx, cy, cz);
      }
    } else if (!activeConstellation && prevConstellation.current) {
      // Return to overview
      isAnimating.current = true;
      targetPos.current.set(0, 35, 55);
      targetLookAt.current.set(0, 0, 0);
    }
    prevConstellation.current = activeConstellation;
  }, [activeConstellation]);

  useEffect(() => {
    if (selectedPlanet && selectedPlanet !== prevSelected.current) {
      const planet = planetData.find(p => p.id === selectedPlanet);
      if (planet) {
        isAnimating.current = true;
        // We'll compute the actual position in the frame loop since planets orbit
      }
    } else if (!selectedPlanet && !activeConstellation) {
      // Return to overview
      isAnimating.current = true;
      targetPos.current.set(0, 35, 55);
      targetLookAt.current.set(0, 0, 0);
    }
    prevSelected.current = selectedPlanet;
  }, [selectedPlanet, activeConstellation]);

  useFrame((state) => {
    if (selectedPlanet && !activeConstellation) {
      const planet = planetData.find(p => p.id === selectedPlanet);
      if (!planet) return;

      // For the Sun (stationary)
      if (planet.id === 'sun') {
        targetPos.current.set(0, 4, 12);
        targetLookAt.current.set(0, 0, 0);
      } else {
        // Find the planet's group in the scene to get its world position
        const scene = state.scene;
        let planetWorldPos = null;

        scene.traverse((child) => {
          if (child.isMesh && child.geometry?.type === 'SphereGeometry') {
            const params = child.geometry.parameters;
            if (Math.abs(params.radius - planet.radius) < 0.01) {
              const wp = new THREE.Vector3();
              child.getWorldPosition(wp);
              // Check if this is the right planet by orbit radius
              const dist = Math.sqrt(wp.x * wp.x + wp.z * wp.z);
              if (planet.id === 'sun' || Math.abs(dist - planet.orbitRadius) < 3) {
                planetWorldPos = wp;
              }
            }
          }
        });

        if (planetWorldPos) {
          // Position the camera offset from the planet
          const offset = planet.radius * 4 + 2;
          targetPos.current.set(
            planetWorldPos.x + offset * 0.5,
            planetWorldPos.y + offset * 0.6,
            planetWorldPos.z + offset
          );
          targetLookAt.current.copy(planetWorldPos);
        }
      }
      isAnimating.current = true;
    }

    // Smooth interpolation
    if (isAnimating.current) {
      const lerpFactor = 0.03;
      camera.position.lerp(targetPos.current, lerpFactor);
      currentLookAt.current.lerp(targetLookAt.current, lerpFactor);
      camera.lookAt(currentLookAt.current);

      // Stop animating when close enough (only when returning to overview)
      if (!selectedPlanet && !activeConstellation) {
        const dist = camera.position.distanceTo(targetPos.current);
        if (dist < 0.1) {
          isAnimating.current = false;
        }
      }
    }
  });

  return null;
}
