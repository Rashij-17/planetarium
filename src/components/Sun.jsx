import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getPlanetTexture } from '../data/textureGenerator';

/**
 * Sun component — central star with:
 * - Procedural plasma Canvas texture with animated UV offset
 * - Shadow-casting PointLight at the center (castShadow = true)
 * - Optimized shadow map: 2048x2048, bias -0.0001, near 0.5 far 200
 * - Pulsating corona glow layers
 */
export default function Sun({ data, onClick, isSelected }) {
  const meshRef = useRef();
  const glowRef = useRef();
  const coronaRef = useRef();
  const matRef = useRef();

  // Get the procedural sun texture
  const sunTexture = useMemo(() => {
    const tex = getPlanetTexture('sun');
    if (tex) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    return tex;
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.1;

    // Animate texture offset to simulate solar plasma convection
    if (sunTexture) {
      sunTexture.offset.x += delta * 0.008;
      sunTexture.offset.y += delta * 0.003;
      sunTexture.needsUpdate = false; // offset animation doesn't need full update
    }

    if (coronaRef.current) {
      coronaRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.05);
    }
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 1.2) * 0.03);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/*
        PRIMARY SHADOW-CASTING POINT LIGHT
        -----------------------------------
        All planets with receiveShadow=true will show realistic day/night.
        
        Shadow configuration:
        - mapSize: 2048×2048 for crisp shadow boundaries
        - bias: -0.0001 to prevent shadow acne (self-shadowing artifacts)
        - camera.near/far: 0.5 to 200 — tuned for our solar system scale
      */}
      <pointLight
        color="#fff5e0"
        intensity={400}
        distance={250}
        decay={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0001}
        shadow-camera-near={0.5}
        shadow-camera-far={200}
      />

      {/* Secondary warm fill — no shadows */}
      <pointLight color="#ff8800" intensity={60} distance={40} decay={2} />

      {/* Sun sphere — with procedural plasma texture */}
      <mesh ref={meshRef} onClick={(e) => { e.stopPropagation(); onClick(); }}>
        <sphereGeometry args={[data.radius, 64, 64]} />
        {sunTexture ? (
          <meshBasicMaterial
            ref={matRef}
            map={sunTexture}
            toneMapped={false}
          />
        ) : (
          <meshBasicMaterial color={data.color} toneMapped={false} />
        )}
      </mesh>

      {/* Inner glow shell */}
      <mesh ref={glowRef} scale={1.18}>
        <sphereGeometry args={[data.radius, 32, 32]} />
        <meshBasicMaterial color="#ff8800" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>

      {/* Outer corona — pulsating */}
      <mesh ref={coronaRef} scale={1.45}>
        <sphereGeometry args={[data.radius, 32, 32]} />
        <meshBasicMaterial color="#ff6600" transparent opacity={0.04} side={THREE.BackSide} />
      </mesh>

      {/* Selection ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[data.radius + 0.8, data.radius + 0.95, 64]} />
          <meshBasicMaterial color="#7ecac1" transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
