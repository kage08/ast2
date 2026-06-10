// Procedural equirectangular surface textures, generated on <canvas>.
// Seeded value-noise fBm keeps every world stable between sessions.

import * as THREE from 'three';

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed) {
  const rand = mulberry32(seed);
  const SIZE = 256;
  const grid = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  function smooth(t) { return t * t * (3 - 2 * t); }

  // Wraps in x so textures tile seamlessly around the sphere.
  function noise2(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const x0 = ((xi % SIZE) + SIZE) % SIZE;
    const x1 = (x0 + 1) % SIZE;
    const y0 = ((yi % SIZE) + SIZE) % SIZE;
    const y1 = (y0 + 1) % SIZE;
    const v00 = grid[y0 * SIZE + x0], v10 = grid[y0 * SIZE + x1];
    const v01 = grid[y1 * SIZE + x0], v11 = grid[y1 * SIZE + x1];
    const sx = smooth(xf), sy = smooth(yf);
    return v00 + (v10 - v00) * sx + (v01 - v00) * sy + (v11 + v00 - v10 - v01) * sx * sy;
  }

  function fbm(x, y, octaves = 5, lacunarity = 2, gain = 0.5) {
    let amp = 0.5, freq = 1, sum = 0, norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * noise2(x * freq, y * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  }

  return { noise2, fbm, rand };
}

function hexToRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

function lerpColor(c1, c2, t) {
  return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
}

function rampColor(stops, t) {
  t = Math.min(1, Math.max(0, t));
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const span = stops[i][0] - stops[i - 1][0];
      const local = span > 0 ? (t - stops[i - 1][0]) / span : 0;
      return lerpColor(stops[i - 1][1], stops[i][1], local);
    }
  }
  return stops[stops.length - 1][1];
}

function paint(w, h, fn) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fn(x / w, y / h, x, y);
      const i = (y * w + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const W = 1024, H = 512;
const SMALL_W = 512, SMALL_H = 256;

// ---- Recipes -------------------------------------------------------------

function bandedGiant(seed, stops, { turbulence = 0.06, bandFreq = 11, storm = null }) {
  const { fbm, rand } = makeNoise(seed);
  return paint(W, H, (u, v) => {
    const warp = (fbm(u * 24, v * 6, 5) - 0.5) * turbulence;
    const lat = v + warp + (fbm(u * 3, v * 18, 4) - 0.5) * turbulence * 0.7;
    let t = 0.5 + 0.5 * Math.sin(lat * Math.PI * bandFreq + fbm(u * 2, v * 2, 3) * 4);
    t = t * 0.75 + fbm(u * 40, v * 12, 4) * 0.25;
    let c = rampColor(stops, t);
    if (storm) {
      const du = Math.min(Math.abs(u - storm.u), 1 - Math.abs(u - storm.u)) / storm.ru;
      const dv = (v - storm.v) / storm.rv;
      const d2 = du * du + dv * dv;
      if (d2 < 1) {
        const s = 1 - d2;
        const swirl = 0.5 + 0.5 * Math.sin(d2 * 14 + fbm(u * 30, v * 30, 3) * 5);
        c = lerpColor(c, lerpColor(storm.color, [255, 240, 220], swirl * 0.25), s * 0.9);
      }
    }
    void rand;
    return c;
  });
}

function rockyWorld(seed, stops, { craters = 0, roughness = 1, octaves = 6 }) {
  const { fbm, rand } = makeNoise(seed);
  const craterList = [];
  for (let i = 0; i < craters; i++) {
    craterList.push({ u: rand(), v: 0.08 + rand() * 0.84, r: 0.004 + rand() * rand() * 0.05 });
  }
  return paint(W, H, (u, v) => {
    let t = fbm(u * 14 * roughness, v * 7 * roughness, octaves);
    for (const c of craterList) {
      const du = Math.min(Math.abs(u - c.u), 1 - Math.abs(u - c.u));
      const dv = Math.abs(v - c.v) * 0.5;
      const d = Math.sqrt(du * du + dv * dv);
      if (d < c.r) {
        const x = d / c.r;
        t += (x > 0.75 ? (1 - x) * 0.9 : -(0.35 - x * 0.3)) * 0.8; // rim highlight, dark floor
      }
    }
    return rampColor(stops, t);
  });
}

function earthLike(seed) {
  const { fbm } = makeNoise(seed);
  const ocean = [
    [0, [8, 22, 52]], [0.5, [13, 41, 84]], [1, [26, 71, 122]],
  ];
  const land = [
    [0, [46, 84, 52]], [0.35, [82, 110, 60]], [0.6, [134, 122, 74]], [0.8, [128, 104, 84]], [1, [220, 218, 212]],
  ];
  return paint(W, H, (u, v) => {
    const continent = fbm(u * 5, v * 2.5, 6, 2.2, 0.55);
    const detail = fbm(u * 22, v * 11, 5);
    const e = continent * 0.72 + detail * 0.28;
    const polar = Math.pow(Math.abs(v - 0.5) * 2, 6);
    let c;
    if (e > 0.52) {
      c = rampColor(land, (e - 0.52) / 0.48 + detail * 0.1);
    } else {
      c = rampColor(ocean, e / 0.52);
    }
    if (polar > 0.35 + detail * 0.18) c = lerpColor(c, [235, 240, 245], 0.92);
    // soft cloud veil
    const cloud = fbm(u * 9 + 40, v * 5 + 40, 5);
    if (cloud > 0.58) c = lerpColor(c, [250, 250, 252], (cloud - 0.58) * 1.6);
    return c;
  });
}

function venusian(seed) {
  const { fbm } = makeNoise(seed);
  const stops = [
    [0, [142, 102, 50]], [0.4, [196, 154, 88]], [0.7, [228, 192, 126]], [1, [246, 226, 176]],
  ];
  return paint(W, H, (u, v) => {
    const flow = fbm(u * 7 + fbm(u * 3, v * 3, 3) * 1.6, v * 4, 5);
    const band = 0.5 + 0.5 * Math.sin((v + flow * 0.18) * Math.PI * 5);
    return rampColor(stops, flow * 0.55 + band * 0.45);
  });
}

function icyWorld(seed, base, crack) {
  const { fbm } = makeNoise(seed);
  return paint(SMALL_W, SMALL_H, (u, v) => {
    const t = fbm(u * 10, v * 5, 5);
    let c = lerpColor(base, [255, 255, 255], t * 0.35);
    const lines = Math.abs(fbm(u * 16, v * 8, 4) - 0.5);
    if (lines < 0.035) c = lerpColor(c, crack, 1 - lines / 0.035);
    return c;
  });
}

function sunSurface(seed) {
  const { fbm } = makeNoise(seed);
  const stops = [
    [0, [255, 120, 20]], [0.45, [255, 170, 40]], [0.75, [255, 215, 90]], [1, [255, 250, 200]],
  ];
  return paint(W, H, (u, v) => {
    const g = fbm(u * 30, v * 15, 6, 2.4, 0.55);
    const cell = fbm(u * 90, v * 45, 4);
    return rampColor(stops, g * 0.6 + cell * 0.4);
  });
}

function saturnRings(seed) {
  const { fbm, rand } = makeNoise(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 1;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(512, 1);
  for (let x = 0; x < 512; x++) {
    const t = x / 512;
    let a = 0.75 * (0.55 + 0.45 * fbm(t * 60, 0.5, 4));
    // Cassini-like division + ringlet gaps
    if (t > 0.62 && t < 0.68) a *= 0.06;
    if (t > 0.33 && t < 0.345) a *= 0.25;
    if (t > 0.84 && t < 0.85) a *= 0.3;
    if (t < 0.05) a *= t / 0.05;
    if (t > 0.97) a *= (1 - t) / 0.03;
    const shade = 190 + fbm(t * 30, 0, 3) * 60;
    const i = x * 4;
    img.data[i] = shade; img.data[i + 1] = shade * 0.92; img.data[i + 2] = shade * 0.78;
    img.data[i + 3] = Math.min(255, a * 255);
  }
  void rand;
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---- Public API ----------------------------------------------------------

const recipes = {
  sun: () => sunSurface(11),
  mercury: () => rockyWorld(21, [
    [0, [62, 56, 52]], [0.45, [112, 103, 95]], [0.75, [156, 146, 134]], [1, [205, 198, 188]],
  ], { craters: 90, roughness: 1.4 }),
  venus: () => venusian(31),
  earth: () => earthLike(41),
  mars: () => rockyWorld(51, [
    [0, [84, 38, 24]], [0.4, [146, 72, 40]], [0.65, [193, 99, 62]], [0.85, [214, 140, 96]], [1, [240, 230, 224]],
  ], { craters: 40, roughness: 1.1 }),
  jupiter: () => bandedGiant(61, [
    [0, [142, 104, 74]], [0.3, [196, 158, 116]], [0.55, [226, 204, 172]], [0.75, [176, 134, 96]], [1, [244, 230, 208]],
  ], { bandFreq: 13, turbulence: 0.09, storm: { u: 0.3, v: 0.66, ru: 0.055, rv: 0.045, color: [196, 88, 56] } }),
  saturn: () => bandedGiant(71, [
    [0, [168, 138, 96]], [0.35, [206, 178, 128]], [0.6, [228, 204, 156]], [1, [243, 228, 190]],
  ], { bandFreq: 9, turbulence: 0.05 }),
  uranus: () => bandedGiant(81, [
    [0, [120, 178, 184]], [0.5, [152, 208, 212]], [1, [196, 234, 234]],
  ], { bandFreq: 5, turbulence: 0.03 }),
  neptune: () => bandedGiant(91, [
    [0, [40, 64, 150]], [0.4, [62, 96, 196]], [0.7, [96, 134, 222]], [1, [150, 182, 236]],
  ], { bandFreq: 7, turbulence: 0.07, storm: { u: 0.62, v: 0.42, ru: 0.04, rv: 0.05, color: [22, 36, 96] } }),
  pluto: () => rockyWorld(101, [
    [0, [96, 70, 54]], [0.4, [164, 128, 96]], [0.7, [214, 184, 150]], [1, [244, 238, 228]],
  ], { craters: 22, roughness: 0.9 }),
  ceres: () => rockyWorld(111, [
    [0, [70, 66, 60]], [0.5, [118, 112, 102]], [0.9, [160, 152, 140]], [1, [240, 240, 235]],
  ], { craters: 70, roughness: 1.3 }),
  vesta: () => rockyWorld(121, [
    [0, [88, 80, 68]], [0.5, [140, 128, 110]], [1, [196, 186, 168]],
  ], { craters: 80, roughness: 1.5 }),
  eris: () => icyWorld(131, [212, 208, 200], [150, 150, 160]),
  makemake: () => rockyWorld(141, [
    [0, [120, 70, 48]], [0.5, [178, 118, 80]], [1, [226, 180, 140]],
  ], { craters: 12, roughness: 0.8 }),
  haumea: () => icyWorld(151, [206, 210, 218], [160, 165, 178]),
  halley: () => rockyWorld(161, [
    [0, [28, 26, 24]], [0.6, [56, 52, 48]], [1, [96, 92, 86]],
  ], { craters: 25, roughness: 1.6 }),

  // moons
  moon: () => rockyWorld(201, [
    [0, [52, 50, 48]], [0.45, [105, 102, 98]], [0.75, [150, 147, 142]], [1, [200, 198, 194]],
  ], { craters: 110, roughness: 1.3 }),
  io: () => rockyWorld(211, [
    [0, [120, 90, 30]], [0.35, [190, 160, 60]], [0.6, [222, 196, 96]], [0.8, [170, 110, 60]], [1, [240, 234, 200]],
  ], { craters: 0, roughness: 1.2, octaves: 6 }),
  europa: () => icyWorld(221, [206, 196, 178], [150, 96, 70]),
  ganymede: () => rockyWorld(231, [
    [0, [62, 58, 52]], [0.5, [118, 110, 100]], [1, [180, 172, 160]],
  ], { craters: 50, roughness: 1.1 }),
  callisto: () => rockyWorld(241, [
    [0, [48, 44, 40]], [0.5, [96, 90, 82]], [1, [160, 152, 140]],
  ], { craters: 130, roughness: 1.4 }),
  titan: () => venusian(251),
  enceladus: () => icyWorld(261, [232, 238, 242], [170, 196, 210]),
  rhea: () => rockyWorld(271, [
    [0, [110, 106, 100]], [0.5, [160, 156, 148]], [1, [212, 208, 200]],
  ], { craters: 70, roughness: 1.2 }),
  iapetus: () => rockyWorld(281, [
    [0, [30, 26, 22]], [0.45, [70, 60, 50]], [0.7, [150, 142, 130]], [1, [220, 214, 204]],
  ], { craters: 60, roughness: 1.0 }),
  titania: () => rockyWorld(291, [
    [0, [88, 84, 80]], [0.5, [136, 130, 124]], [1, [188, 182, 176]],
  ], { craters: 50, roughness: 1.1 }),
  miranda: () => icyWorld(301, [186, 184, 180], [120, 118, 116]),
  triton: () => icyWorld(311, [200, 192, 204], [150, 130, 160]),
  phobos: () => rockyWorld(321, [[0, [58, 50, 44]], [1, [140, 126, 112]]], { craters: 40, roughness: 1.8 }),
  deimos: () => rockyWorld(331, [[0, [70, 62, 54]], [1, [150, 138, 124]]], { craters: 30, roughness: 1.7 }),
  charon: () => rockyWorld(341, [
    [0, [70, 64, 60]], [0.5, [120, 112, 106]], [1, [180, 172, 166]],
  ], { craters: 45, roughness: 1.1 }),
};

const cache = new Map();

export function generateTexture(id) {
  if (cache.has(id)) return cache.get(id);
  const recipe = recipes[id];
  if (!recipe) return null;
  const tex = toTexture(recipe());
  cache.set(id, tex);
  return tex;
}

/** Seeded generic regolith texture for any asteroid id (NEO feed, watchlist). */
export function generateAsteroidTexture(id) {
  const key = `asteroid:${id}`;
  if (cache.has(key)) return cache.get(key);
  let seed = 7;
  for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
  const base = 40 + (Math.abs(seed) % 50);
  const tex = toTexture(
    rockyWorld(seed, [
      [0, [base * 0.7, base * 0.66, base * 0.6]],
      [0.5, [base * 1.5, base * 1.4, base * 1.25]],
      [1, [base * 2.4, base * 2.3, base * 2.1]],
    ], { craters: 30 + (Math.abs(seed) % 40), roughness: 1.6 })
  );
  cache.set(key, tex);
  return tex;
}

/** Generate every texture up-front, yielding to the event loop so a loading
 *  screen can animate. onProgress(done, total, currentId). */
export async function pregenerateTextures(onProgress) {
  const ids = Object.keys(recipes);
  for (let i = 0; i < ids.length; i++) {
    generateTexture(ids[i]);
    onProgress?.(i + 1, ids.length, ids[i]);
    await new Promise((r) => requestAnimationFrame(r));
  }
}

export function generateRingTexture() {
  return saturnRings(999);
}

export const TEXTURE_IDS = Object.keys(recipes);
