import { useState, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Polaris — Alpha Ursae Minoris (the Pole Star)
 *
 * Accurately positioned at:
 *   RA  = 02h 31m 49.09s  →  37.9545°
 *   Dec = +89° 15′ 50.8″  →  89.2641°
 *
 * Projected onto the starfield sphere (radius ~155) using
 * standard equatorial → Cartesian (Y-up) conversion.
 *
 * Visual: soft white sphere, faint glow shell, subtle ring crosshair,
 * hover tooltip matching the existing star-tooltip class.
 */
export default function Polaris() {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef();
  const glowRef = useRef();

  // Convert RA/Dec to Cartesian (Y-up, right-hand)
  const position = useMemo(() => {
    const R = 155;
    // RA: 02h 31m 49.09s → degrees → radians
    const raDeg = (2 + 31 / 60 + 49.09 / 3600) * 15; // 37.9545°
    const raRad = THREE.MathUtils.degToRad(raDeg);
    // Dec: +89° 15′ 50.8″ → degrees → radians
    const decDeg = 89 + 15 / 60 + 50.8 / 3600; // 89.2641°
    const decRad = THREE.MathUtils.degToRad(decDeg);

    const x = R * Math.cos(decRad) * Math.cos(raRad);
    const y = R * Math.sin(decRad);
    const z = -R * Math.cos(decRad) * Math.sin(raRad);

    return new THREE.Vector3(x, y, z);
  }, []);

  // Gentle pulse animation for the crosshair ring
  useFrame(({ clock }) => {
    if (ringRef.current) {
      const t = clock.getElapsedTime();
      const scale = 1 + Math.sin(t * 1.2) * 0.08;
      ringRef.current.scale.setScalar(scale);
    }
    if (glowRef.current) {
      const t = clock.getElapsedTime();
      glowRef.current.material.opacity = 0.06 + Math.sin(t * 0.8) * 0.02;
    }
  });

  return (
    <group position={position}>
      {/* Main star sphere */}
      <mesh
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshBasicMaterial
          color="#f0ece4"
          transparent
          opacity={0.92}
          depthWrite={false}
        />
      </mesh>

      {/* Soft outer glow shell */}
      <mesh ref={glowRef} scale={2.8}>
        <sphereGeometry args={[0.7, 12, 12]} />
        <meshBasicMaterial
          color="#e8e4dc"
          transparent
          opacity={0.06}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Subtle crosshair ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.8, 2.0, 32]} />
        <meshBasicMaterial
          color="#d4cfc6"
          transparent
          opacity={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hover tooltip */}
      {hovered && (
        <Html
          center
          distanceFactor={80}
          style={{ pointerEvents: 'none', whiteSpace: 'nowrap' }}
        >
          <div className="polaris-tooltip">
            <span className="polaris-tooltip-name">Polaris</span>
            <span className="polaris-tooltip-detail">α Ursae Minoris · mag 1.98</span>
          </div>
        </Html>
      )}
    </group>
  );
}
