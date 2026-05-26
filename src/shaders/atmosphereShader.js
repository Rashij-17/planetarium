/**
 * atmosphereShader.js
 *
 * Custom GLSL shaders implementing a Fresnel-based atmospheric glow effect.
 *
 * Concept: The Fresnel effect makes edges of a sphere appear brighter when
 * viewed at glancing angles. By computing the dot product between the surface
 * normal and the view direction, we create a rim-light halo that simulates
 * atmospheric scattering — thicker atmosphere at the limb, thinner head-on.
 *
 * This shader is applied to a slightly larger, transparent sphere overlaying
 * the planet mesh. It uses AdditiveBlending for a natural volumetric look.
 */

export const atmosphereVertexShader = /* glsl */ `
  // Pass the surface normal and view-space position to the fragment shader
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    // Transform normal to world space
    vNormal = normalize(normalMatrix * normal);

    // Compute view-space position for Fresnel calculation
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uAtmosphereColor;
  uniform float uIntensity;
  uniform float uPower;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    // Compute Fresnel factor:
    // dot(normal, viewDir) = 1.0 when facing camera, 0.0 at edges
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = 1.0 - abs(dot(vNormal, viewDir));

    // Apply power curve to control the falloff width
    float atmosphere = pow(fresnel, uPower) * uIntensity;

    // Fade out completely at the center to avoid a flat disc look
    gl_FragColor = vec4(uAtmosphereColor, atmosphere);
  }
`;
