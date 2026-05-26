import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { constellationStudyData } from '../data/planetData';

/**
 * ConstellationLines — real constellation star maps for:
 * Orion, Ursa Major, Cassiopeia, Taurus, and Leo.
 * 
 * Features:
 * - Actual star positions (relative coordinates)
 * - Connecting lines with glowing materials
 * - Star name tooltips on hover
 * - Smooth opacity transition on toggle
 * - Highlight active constellation
 */
export default function ConstellationLines({ visible = true, activeConstellation, onConstellationHover }) {
  const groupRef = useRef();
  const currentOpacity = useRef(1);

  // Smooth fade transition on toggle
  useFrame(() => {
    const target = visible ? 1 : 0;
    currentOpacity.current += (target - currentOpacity.current) * 0.06;

    if (groupRef.current) {
      groupRef.current.visible = currentOpacity.current > 0.01;
      groupRef.current.traverse((child) => {
        if (child.material && child.material._baseOpacity !== undefined) {
          child.material.opacity = child.material._baseOpacity * currentOpacity.current;
        }
      });
    }
  });

  // Build geometry for each constellation
  const constellationElements = useMemo(() => {
    return constellationStudyData.map(constellation => {
      const { stars, connections, id } = constellation;
      const starPositions = stars.map(s => new THREE.Vector3(s.x, s.y, s.z));

      // Build line segments for connections
      const linePoints = [];
      connections.forEach(([from, to]) => {
        linePoints.push(starPositions[from], starPositions[to]);
      });

      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);

      return {
        id,
        name: constellation.name,
        lineGeo,
        stars: stars.map((s, i) => ({
          ...s,
          position: starPositions[i],
        })),
      };
    });
  }, []);

  return (
    <group ref={groupRef}>
      {constellationElements.map(({ id, name, lineGeo, stars }) => {
        const isActive = activeConstellation === id;
        const lineOpacity = isActive ? 0.7 : 0.25;
        const dotOpacity = isActive ? 0.9 : 0.5;

        return (
          <group key={id}>
            {/* Connecting lines — using LineSegments for separate line pairs */}
            <lineSegments geometry={lineGeo}>
              <lineBasicMaterial
                color={isActive ? '#e0d0ff' : '#c0b0e0'}
                transparent
                opacity={lineOpacity}
                depthWrite={false}
                ref={(mat) => { if (mat) mat._baseOpacity = lineOpacity; }}
              />
            </lineSegments>

            {/* Star dots */}
            {stars.map((star, j) => (
              <StarDot
                key={j}
                star={star}
                isActive={isActive}
                dotOpacity={dotOpacity}
                constellationId={id}
              />
            ))}
          </group>
        );
      })}
    </group>
  );
}

/**
 * Individual star dot with hover tooltip
 */
function StarDot({ star, isActive, dotOpacity, constellationId }) {
  const [hovered, setHovered] = useState(false);
  const dotSize = isActive ? 0.6 : 0.4;
  const brightnessScale = Math.max(0.5, 1 - star.magnitude / 5);

  return (
    <group position={star.position}>
      <mesh
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[dotSize * brightnessScale, 12, 12]} />
        <meshBasicMaterial
          color={star.color || '#e0d8f0'}
          transparent
          opacity={dotOpacity}
          depthWrite={false}
          ref={(mat) => { if (mat) mat._baseOpacity = dotOpacity; }}
        />
      </mesh>

      {/* Glow shell for bright stars */}
      {star.magnitude < 2 && (
        <mesh scale={2}>
          <sphereGeometry args={[dotSize * brightnessScale, 8, 8]} />
          <meshBasicMaterial
            color={star.color || '#e0d8f0'}
            transparent
            opacity={0.1}
            depthWrite={false}
            side={THREE.BackSide}
            ref={(mat) => { if (mat) mat._baseOpacity = 0.1; }}
          />
        </mesh>
      )}

      {/* Star name tooltip on hover */}
      {hovered && (
        <Html
          center
          distanceFactor={80}
          style={{
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <div className="star-tooltip">
            {star.name}
          </div>
        </Html>
      )}
    </group>
  );
}
