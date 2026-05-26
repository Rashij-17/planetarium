/**
 * textureGenerator.js
 *
 * Procedural texture generator for all solar system bodies.
 * Renders high-detail textures onto HTML5 Canvas and returns THREE.CanvasTexture objects.
 * No external image dependencies — fully offline, no CORS issues.
 */
import * as THREE from 'three';

const TEX_W = 1024;
const TEX_H = 512;

/* ===== Noise helpers ===== */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Simple value noise with smooth interpolation */
function valueNoise2D(x, y, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const hash = (a, b) => {
    let h = (a * 374761393 + b * 668265263 + seed) | 0;
    h = ((h ^ (h >> 13)) * 1274126177) | 0;
    return (h & 0x7fffffff) / 0x7fffffff;
  };
  const n00 = hash(ix, iy), n10 = hash(ix + 1, iy);
  const n01 = hash(ix, iy + 1), n11 = hash(ix + 1, iy + 1);
  return n00 * (1 - sx) * (1 - sy) + n10 * sx * (1 - sy) + n01 * (1 - sx) * sy + n11 * sx * sy;
}

/** Fractal Brownian motion */
function fbm(x, y, octaves = 6, seed = 0) {
  let val = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise2D(x * freq, y * freq, seed + i * 100);
    amp *= 0.5;
    freq *= 2;
  }
  return val;
}

/** Turbulence (absolute value fbm) */
function turbulence(x, y, octaves = 5, seed = 0) {
  let val = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * Math.abs(valueNoise2D(x * freq, y * freq, seed + i * 100) * 2 - 1);
    amp *= 0.5;
    freq *= 2;
  }
  return val;
}

function lerpColor(r1, g1, b1, r2, g2, b2, t) {
  return [r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t];
}

function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

/* ===== Individual planet texture generators ===== */

function generateSunTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const n1 = fbm(u * 8, v * 4, 6, 42);
      const n2 = turbulence(u * 12 + 0.5, v * 6, 5, 99);
      const n3 = fbm(u * 16, v * 8, 4, 200);
      const brightness = clamp(0.6 + n1 * 0.3 + n2 * 0.15 - n3 * 0.1);
      const granule = clamp(0.85 + (n3 - 0.5) * 0.3);
      // solar palette: deep orange core → bright yellow surface
      const [r, g, b] = lerpColor(255, 100, 0, 255, 220, 60, brightness * granule);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = clamp(r, 0, 255) | 0;
      imgData.data[idx + 1] = clamp(g, 0, 255) | 0;
      imgData.data[idx + 2] = clamp(b, 0, 255) | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateMercuryTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);
  const rand = seededRandom(123);

  // Pre-generate craters
  const craters = [];
  for (let i = 0; i < 120; i++) {
    craters.push({
      cx: rand() * w, cy: rand() * h,
      r: 3 + rand() * 20,
      depth: 0.3 + rand() * 0.5,
    });
  }

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const base = 0.35 + fbm(u * 10, v * 5, 5, 300) * 0.25;
      let crater = 0;
      for (const c of craters) {
        let dx = px - c.cx, dy = py - c.cy;
        // wrap X
        if (dx > w / 2) dx -= w; if (dx < -w / 2) dx += w;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < c.r) {
          const edge = dist / c.r;
          crater = Math.max(crater, (1 - edge) * c.depth * 0.4);
        } else if (dist < c.r * 1.3) {
          crater = Math.min(crater, -0.05);
        }
      }
      const val = clamp(base - crater);
      const [r, g, b] = lerpColor(80, 72, 60, 180, 170, 150, val);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = r | 0;
      imgData.data[idx + 1] = g | 0;
      imgData.data[idx + 2] = b | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateVenusTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const swirl = fbm(u * 6 + Math.sin(v * 8) * 0.3, v * 3, 6, 500);
      const cloud = turbulence(u * 10, v * 5 + swirl * 0.5, 5, 600);
      const val = clamp(0.5 + swirl * 0.3 + cloud * 0.2);
      const [r, g, b] = lerpColor(200, 160, 60, 245, 210, 120, val);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = r | 0;
      imgData.data[idx + 1] = g | 0;
      imgData.data[idx + 2] = b | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateEarthTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const lat = (v - 0.5) * Math.PI;

      // Continent-like noise
      const continent = fbm(u * 6, v * 3, 7, 700);
      const detail = fbm(u * 20, v * 10, 4, 710);
      const landMask = continent > 0.48 ? 1 : 0;
      const polar = Math.abs(lat) > 1.15 ? clamp((Math.abs(lat) - 1.15) * 5) : 0;

      let r, g, b;
      if (polar > 0.3) {
        // Ice caps
        [r, g, b] = lerpColor(200, 210, 220, 250, 252, 255, polar);
      } else if (landMask) {
        // Land: green to brown
        const elev = clamp(continent - 0.48) * 5;
        if (elev > 0.7) {
          [r, g, b] = lerpColor(140, 110, 70, 110, 90, 55, detail);
        } else {
          [r, g, b] = lerpColor(50, 120, 45, 100, 140, 60, detail);
        }
      } else {
        // Ocean: dark blue to medium blue
        const depth = clamp(0.48 - continent) * 5;
        [r, g, b] = lerpColor(30, 60, 140, 50, 100, 190, 1 - depth);
      }

      const idx = (py * w + px) * 4;
      imgData.data[idx] = clamp(r, 0, 255) | 0;
      imgData.data[idx + 1] = clamp(g, 0, 255) | 0;
      imgData.data[idx + 2] = clamp(b, 0, 255) | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateEarthCloudTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const cloud1 = fbm(u * 8, v * 4, 6, 800);
      const cloud2 = fbm(u * 14, v * 7, 4, 810);
      const density = clamp((cloud1 * 0.7 + cloud2 * 0.3 - 0.35) * 3);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = 255;
      imgData.data[idx + 1] = 255;
      imgData.data[idx + 2] = 255;
      imgData.data[idx + 3] = (density * 180) | 0;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateMarsTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const lat = (v - 0.5) * Math.PI;
      const terrain = fbm(u * 8, v * 4, 6, 900);
      const detail = fbm(u * 20, v * 10, 4, 910);
      const volcanic = fbm(u * 5 + 2, v * 3, 5, 920);
      const polar = Math.abs(lat) > 1.25 ? clamp((Math.abs(lat) - 1.25) * 6) : 0;

      let r, g, b;
      if (polar > 0.2) {
        // Polar ice caps
        [r, g, b] = lerpColor(190, 140, 100, 230, 225, 215, polar);
      } else if (volcanic > 0.6) {
        // Dark volcanic regions (Syrtis Major)
        [r, g, b] = lerpColor(90, 50, 30, 120, 70, 40, detail);
      } else {
        // Ochre-red dust
        const val = clamp(0.4 + terrain * 0.4 + detail * 0.15);
        [r, g, b] = lerpColor(160, 80, 30, 210, 140, 70, val);
      }

      const idx = (py * w + px) * 4;
      imgData.data[idx] = clamp(r, 0, 255) | 0;
      imgData.data[idx + 1] = clamp(g, 0, 255) | 0;
      imgData.data[idx + 2] = clamp(b, 0, 255) | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateJupiterTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      // Gas band structure — sinusoidal latitude bands
      const band = Math.sin(v * Math.PI * 14) * 0.5 + 0.5;
      const turb = fbm(u * 12 + band * 0.5, v * 6, 5, 1000);
      const detail = turbulence(u * 20, v * 10, 4, 1010);

      // Great Red Spot (approximate)
      const spotX = 0.65, spotY = 0.58;
      let dx = u - spotX, dy = v - spotY;
      if (dx > 0.5) dx -= 1; if (dx < -0.5) dx += 1;
      const spotDist = Math.sqrt((dx * 3) ** 2 + (dy * 6) ** 2);
      const spotFactor = spotDist < 0.08 ? clamp(1 - spotDist / 0.08) : 0;

      let r, g, b;
      if (spotFactor > 0) {
        [r, g, b] = lerpColor(180, 120, 70, 200, 80, 40, spotFactor);
      } else {
        const val = clamp(band * 0.6 + turb * 0.3 + detail * 0.1);
        [r, g, b] = lerpColor(170, 130, 80, 230, 200, 150, val);
      }

      const idx = (py * w + px) * 4;
      imgData.data[idx] = clamp(r, 0, 255) | 0;
      imgData.data[idx + 1] = clamp(g, 0, 255) | 0;
      imgData.data[idx + 2] = clamp(b, 0, 255) | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateSaturnTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      // Subtle bands — softer than Jupiter
      const band = Math.sin(v * Math.PI * 10) * 0.5 + 0.5;
      const turb = fbm(u * 8, v * 4, 5, 1100);
      const val = clamp(0.5 + band * 0.3 + turb * 0.2);
      const [r, g, b] = lerpColor(210, 190, 140, 240, 225, 175, val);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = r | 0;
      imgData.data[idx + 1] = g | 0;
      imgData.data[idx + 2] = b | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateSaturnRingTexture(w = 512, h = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w;
      // Ring bands with gaps (Cassini division ~0.5-0.55)
      const cassini = (u > 0.48 && u < 0.55) ? 0.2 : 1.0;
      const encke = (u > 0.78 && u < 0.80) ? 0.3 : 1.0;
      const density = cassini * encke * (0.5 + fbm(u * 40, py / h * 2, 3, 1150) * 0.5);
      const brightness = clamp(0.6 + u * 0.3);
      const [r, g, b] = lerpColor(190, 170, 130, 230, 215, 170, brightness);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = r | 0;
      imgData.data[idx + 1] = g | 0;
      imgData.data[idx + 2] = b | 0;
      imgData.data[idx + 3] = (density * 200) | 0;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateUranusTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const haze = fbm(u * 6, v * 3, 5, 1200);
      const band = Math.sin(v * Math.PI * 6) * 0.15;
      const val = clamp(0.5 + haze * 0.3 + band);
      const [r, g, b] = lerpColor(80, 170, 190, 140, 210, 220, val);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = r | 0;
      imgData.data[idx + 1] = g | 0;
      imgData.data[idx + 2] = b | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function generateNeptuneTexture(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = px / w, v = py / h;
      const base = fbm(u * 8, v * 4, 6, 1300);
      const streak = fbm(u * 14 + Math.sin(v * 6) * 0.4, v * 8, 4, 1310);
      const band = Math.sin(v * Math.PI * 8) * 0.1;
      // Dark storm spot
      let dx = u - 0.3, dy = v - 0.45;
      if (dx > 0.5) dx -= 1; if (dx < -0.5) dx += 1;
      const stormDist = Math.sqrt((dx * 4) ** 2 + (dy * 8) ** 2);
      const storm = stormDist < 0.06 ? clamp(1 - stormDist / 0.06) * 0.3 : 0;

      const val = clamp(0.4 + base * 0.3 + streak * 0.15 + band - storm);
      const [r, g, b] = lerpColor(30, 40, 140, 80, 100, 200, val);
      const idx = (py * w + px) * 4;
      imgData.data[idx] = r | 0;
      imgData.data[idx + 1] = g | 0;
      imgData.data[idx + 2] = b | 0;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/* ===== Texture cache ===== */
const textureCache = {};

/**
 * Get a procedural THREE.CanvasTexture for the given planet id.
 * Textures are cached so they're only generated once.
 */
export function getPlanetTexture(planetId) {
  if (textureCache[planetId]) return textureCache[planetId];

  const generators = {
    sun: generateSunTexture,
    mercury: generateMercuryTexture,
    venus: generateVenusTexture,
    earth: generateEarthTexture,
    mars: generateMarsTexture,
    jupiter: generateJupiterTexture,
    saturn: generateSaturnTexture,
    uranus: generateUranusTexture,
    neptune: generateNeptuneTexture,
  };

  const gen = generators[planetId];
  if (!gen) return null;

  const canvas = gen();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipMapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  textureCache[planetId] = texture;
  return texture;
}

/**
 * Get the Earth cloud layer texture.
 */
export function getEarthCloudTexture() {
  if (textureCache['earth_clouds']) return textureCache['earth_clouds'];
  const canvas = generateEarthCloudTexture();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  textureCache['earth_clouds'] = texture;
  return texture;
}

/**
 * Get the Saturn ring texture.
 */
export function getSaturnRingTexture() {
  if (textureCache['saturn_ring']) return textureCache['saturn_ring'];
  const canvas = generateSaturnRingTexture();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  textureCache['saturn_ring'] = texture;
  return texture;
}

/**
 * Get an animated sun texture (call needsUpdate = true each frame).
 * Returns { texture, canvas, ctx } for manual animation.
 */
export function getSunAnimatedTexture() {
  if (textureCache['sun_anim']) return textureCache['sun_anim'];
  const canvas = generateSunTexture();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  const result = { texture, canvas, ctx: canvas.getContext('2d') };
  textureCache['sun_anim'] = result;
  return result;
}
