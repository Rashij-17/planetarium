import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { atmosphereVertexShader, atmosphereFragmentShader } from '../shaders/atmosphereShader';
import { getPlanetTexture, getEarthCloudTexture, getSaturnRingTexture } from '../data/textureGenerator';

/**
 * Planet component — orbiting 3D sphere with:
 * - Procedural Canvas textures (diffuse maps)
 * - Custom Fresnel GLSL atmosphere shader overlay
 * - Shadow receiving from the central sun PointLight
 * - Continuous orbit + self-rotation about the tilted axis
 * - Axial tilt line visualization
 * - Equatorial plane reference ring
 * - Earth cloud shell
 * - Saturn ring with procedural texture
 */
export default function Planet({ data, onClick, isSelected, simTime, simSpeed, isSimulating }) {
  const meshRef = useRef();
  const groupRef = useRef();
  const atmosRef = useRef();
  const cloudRef = useRef();
  const angleRef = useRef(Math.random() * Math.PI * 2);

  // Get procedural texture for this planet
  const planetTexture = useMemo(() => getPlanetTexture(data.id), [data.id]);
  const cloudTexture = useMemo(() => data.id === 'earth' ? getEarthCloudTexture() : null, [data.id]);
  const ringTexture = useMemo(() => data.hasRings ? getSaturnRingTexture() : null, [data.hasRings]);

  // Convert tiltDegrees to radians for the actual axial tilt
  const tiltRad = useMemo(() => {
    const deg = data.tiltDegrees || 0;
    return (deg * Math.PI) / 180;
  }, [data.tiltDegrees]);

  // Atmosphere shader uniforms (memoized)
  const atmosUniforms = useMemo(() => {
    if (!data.atmosphereShader) return null;
    return {
      uAtmosphereColor: { value: new THREE.Color(...data.atmosphereShader.color) },
      uIntensity: { value: data.atmosphereShader.intensity },
      uPower: { value: data.atmosphereShader.power },
    };
  }, [data.atmosphereShader]);

  // Saturn ring geometry with radial UVs
  const ringGeo = useMemo(() => {
    if (!data.hasRings) return null;
    const geo = new THREE.RingGeometry(data.ringInnerRadius, data.ringOuterRadius, 128);
    // Remap UVs for radial texture mapping
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const dist = Math.sqrt(x * x + y * y);
      const u = (dist - data.ringInnerRadius) / (data.ringOuterRadius - data.ringInnerRadius);
      const angle = Math.atan2(y, x);
      uv.setXY(i, u, angle / (Math.PI * 2) + 0.5);
    }
    return geo;
  }, [data.hasRings, data.ringInnerRadius, data.ringOuterRadius]);

  // Axial tilt line geometry
  const tiltLineGeo = useMemo(() => {
    const length = data.radius * 2.2;
    const points = [
      new THREE.Vector3(0, -length, 0),
      new THREE.Vector3(0, length, 0),
    ];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [data.radius]);

  useFrame((state, delta) => {
    // Orbital motion — use simTime for time-based positioning
    const speedMultiplier = isSimulating ? simSpeed : 0;
    angleRef.current += delta * data.orbitSpeed * 0.3 * speedMultiplier;
    const x = Math.cos(angleRef.current) * data.orbitRadius;
    const z = Math.sin(angleRef.current) * data.orbitRadius;
    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
    }

    // Self-rotation about tilted axis
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * data.rotationSpeed * 2 * (isSimulating ? simSpeed : 1);
    }

    // Rotate cloud shell slightly faster
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * data.rotationSpeed * 2.5 * (isSimulating ? simSpeed : 1);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Planet mesh with procedural texture
          Tilted along the Z-axis to represent axial tilt */}
      <group rotation={[0, 0, tiltRad]}>
        <mesh
          ref={meshRef}
          onClick={(e) => { e.stopPropagation(); onClick(); }}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[data.radius, 64, 64]} />
          {planetTexture ? (
            <meshStandardMaterial
              map={planetTexture}
              emissive={data.emissiveColor || '#000000'}
              emissiveIntensity={0.1}
              roughness={data.roughness || 0.75}
              metalness={data.metalness || 0.05}
            />
          ) : (
            <meshStandardMaterial
              color={data.color}
              emissive={data.emissiveColor || '#000000'}
              emissiveIntensity={0.15}
              roughness={data.roughness || 0.75}
              metalness={data.metalness || 0.05}
            />
          )}
        </mesh>

        {/* Earth cloud shell — slightly larger translucent sphere */}
        {data.id === 'earth' && cloudTexture && (
          <mesh ref={cloudRef} scale={1.02}>
            <sphereGeometry args={[data.radius, 48, 48]} />
            <meshStandardMaterial
              map={cloudTexture}
              transparent
              opacity={0.6}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Axial tilt line — thin glowing line along rotation pole */}
        <line geometry={tiltLineGeo}>
          <lineBasicMaterial
            color="#7ecac1"
            transparent
            opacity={isSelected ? 0.6 : 0.15}
            depthWrite={false}
          />
        </line>

        {/* Equatorial ring — semi-transparent reference for the orbital plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[data.radius + 0.15, data.radius + 0.18, 64]} />
          <meshBasicMaterial
            color="#7ecac1"
            transparent
            opacity={isSelected ? 0.25 : 0.06}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Fresnel atmosphere shader overlay —
          Slightly larger transparent sphere using custom GLSL.
          Uses AdditiveBlending for natural volumetric glow.
          Does NOT participate in shadow system. */}
      {atmosUniforms && (
        <mesh ref={atmosRef} scale={1.12}>
          <sphereGeometry args={[data.radius, 48, 48]} />
          <shaderMaterial
            vertexShader={atmosphereVertexShader}
            fragmentShader={atmosphereFragmentShader}
            uniforms={atmosUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            side={THREE.FrontSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Saturn's rings — with procedural texture */}
      {data.hasRings && ringGeo && (
        <group rotation={[0, 0, tiltRad]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={ringGeo} receiveShadow>
            {ringTexture ? (
              <meshStandardMaterial
                map={ringTexture}
                transparent
                opacity={0.65}
                side={THREE.DoubleSide}
                roughness={0.9}
              />
            ) : (
              <meshStandardMaterial
                color={data.ringColor}
                transparent
                opacity={0.55}
                side={THREE.DoubleSide}
                roughness={0.9}
              />
            )}
          </mesh>
        </group>
      )}

      {/* Selection indicator — subtle teal ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[data.radius + 0.3, data.radius + 0.38, 64]} />
          <meshBasicMaterial color="#7ecac1" transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
