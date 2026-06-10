import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SUN, PLANETS, SMALL_BODIES, FAMOUS_ASTEROIDS, BELTS, AU_KM } from './data/bodies.js';
import { heliocentricPosition, orbitPath, julianDate, centuriesSinceJ2000 } from './orbits.js';
import { generateTexture, generateAsteroidTexture, generateRingTexture } from './textures.js';

// ---- Visual scaling -------------------------------------------------------
// True scale is unusable (the Sun would be a pixel), so distances are
// compressed with a power law and radii with a separate one. Shapes and
// relative ordering stay truthful; magnitudes are stylized.

const DIST_FACTOR = 20;
const DIST_POW = 0.7;
const SUN_RADIUS = 4.6;

export function auToUnits(rAU) {
  return DIST_FACTOR * Math.pow(Math.max(rAU, 1e-6), DIST_POW);
}

function scaleVec(p, target) {
  const r = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
  const s = r > 1e-9 ? auToUnits(r) / r : 0;
  // Ecliptic (x,y,z) -> three.js (x, z-up becomes y)
  target.set(p.x * s, p.z * s, -p.y * s);
  return target;
}

function bodyRadius(km) {
  return Math.max(0.13, 0.03 * Math.pow(km, 0.42));
}

const ORBIT_COLORS = {
  planet: 0x3d5a78,
  'dwarf planet': 0x6a4a6e,
  asteroid: 0x5d5547,
  'near-earth asteroid': 0x8a6a3c,
  comet: 0x3f6b6e,
};
const HAZARD_ORBIT_COLOR = 0x9c3a28;

// ---------------------------------------------------------------------------

export function createSolarSystem(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020308);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 12000);
  camera.position.set(34, 26, 58);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 0.6;
  controls.maxDistance = 1500;

  scene.add(new THREE.AmbientLight(0x223344, 0.55));
  const sunLight = new THREE.PointLight(0xfff2dd, 3.2, 0, 0);
  scene.add(sunLight);

  // ---- Registry -----------------------------------------------------------
  // bodies: id -> { def, group, mesh, labelAnchor, kind, parentId?, visualRadius }
  const bodies = new Map();
  const pickables = [];
  const orbitLines = [];
  const moonOrbitLines = [];
  let orbitsVisible = true;

  // ---- Starfield ----------------------------------------------------------
  {
    const N = 7000;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const tints = [
      [1, 1, 1], [0.78, 0.85, 1], [1, 0.9, 0.75], [1, 0.8, 0.8],
    ];
    for (let i = 0; i < N; i++) {
      // Bias toward a galactic band for a milky-way feel
      const band = Math.random() < 0.45;
      const theta = Math.random() * Math.PI * 2;
      let phi = Math.acos(2 * Math.random() - 1);
      if (band) phi = Math.PI / 2 + (Math.random() - 0.5) * 0.5 * Math.PI * (Math.random() * 0.5);
      const r = 4200 + Math.random() * 2500;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * (band ? 0.4 : 1);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const t = tints[(Math.random() * tints.length) | 0];
      const b = 0.35 + Math.random() * 0.65;
      col[i * 3] = t[0] * b; col[i * 3 + 1] = t[1] * b; col[i * 3 + 2] = t[2] * b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 5.2, vertexColors: true, sizeAttenuation: false, depthWrite: false });
    m.size = 1.6;
    const stars = new THREE.Points(g, m);
    scene.add(stars);
  }

  // ---- Sun ----------------------------------------------------------------
  {
    const tex = generateTexture('sun');
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(SUN_RADIUS, 48, 32),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    mesh.userData.bodyId = 'sun';
    scene.add(mesh);
    pickables.push(mesh);

    // Layered glow sprites
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowCanvas.height = 256;
    const ctx = glowCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,230,180,1)');
    grad.addColorStop(0.25, 'rgba(255,180,90,0.55)');
    grad.addColorStop(0.6, 'rgba(255,120,40,0.16)');
    grad.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    for (const [scale, opacity] of [[7, 0.9], [16, 0.35]]) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      sprite.scale.setScalar(SUN_RADIUS * scale);
      scene.add(sprite);
    }

    bodies.set('sun', { def: SUN, group: mesh, mesh, labelAnchor: mesh, kind: 'star', visualRadius: SUN_RADIUS });
  }

  // ---- Orbiting bodies ----------------------------------------------------
  const jdNow = julianDate(new Date());
  const T0 = centuriesSinceJ2000(jdNow);

  function addOrbitLine(def) {
    const pts = orbitPath(def.elements, T0, def.type === 'comet' ? 512 : 320);
    const v = new THREE.Vector3();
    const flat = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => {
      scaleVec(p, v);
      flat[i * 3] = v.x; flat[i * 3 + 1] = v.y; flat[i * 3 + 2] = v.z;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(flat, 3));
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({
      color: def.hazardous ? HAZARD_ORBIT_COLOR : ORBIT_COLORS[def.type] ?? 0x444444,
      transparent: true,
      opacity: def.type === 'planet' ? 0.5 : 0.32,
    }));
    line.visible = orbitsVisible;
    scene.add(line);
    orbitLines.push(line);
  }

  function buildBody(def) {
    const group = new THREE.Group();
    const r = bodyRadius(def.radiusKm);

    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = THREE.MathUtils.degToRad(-(def.axialTilt ?? 0));
    group.add(tiltGroup);

    let tex = generateTexture(def.id);
    if (!tex && /asteroid/.test(def.type ?? '')) tex = generateAsteroidTexture(def.id);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.92,
      metalness: 0.02,
      color: tex ? 0xffffff : def.color,
    });
    if (def.id === 'earth') {
      mat.emissive = new THREE.Color(0x0a1430);
      mat.emissiveIntensity = 0.35;
    }
    const detail = def.type === 'planet' || def.type === 'dwarf planet' ? 48 : 24;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, detail, detail / 2), mat);
    if (def.ellipsoid) mesh.scale.set(...def.ellipsoid);
    mesh.userData.bodyId = def.id;
    tiltGroup.add(mesh);
    pickables.push(mesh);

    // Invisible pick-helper so tiny bodies are clickable
    if (r < 0.9) {
      const helper = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(r * 2.4, 0.85), 8, 6),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      helper.userData.bodyId = def.id;
      group.add(helper);
      pickables.push(helper);
    }

    // Rings
    if (def.rings) {
      const inner = r * (def.rings.innerKm / def.radiusKm);
      const outer = r * (def.rings.outerKm / def.radiusKm);
      const ringGeo = new THREE.RingGeometry(inner, outer, 128, 1);
      // Re-map UVs radially so the 1D ring texture reads inner->outer
      const uv = ringGeo.attributes.uv;
      const p = ringGeo.attributes.position;
      for (let i = 0; i < uv.count; i++) {
        const d = Math.sqrt(p.getX(i) ** 2 + p.getY(i) ** 2);
        uv.setXY(i, (d - inner) / (outer - inner), 0.5);
      }
      const ringMat = new THREE.MeshBasicMaterial({
        map: def.id === 'saturn' ? generateRingTexture() : null,
        color: def.id === 'saturn' ? 0xffffff : 0x7a8e96,
        transparent: true,
        opacity: def.id === 'saturn' ? 1 : 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      tiltGroup.add(ring);
    }

    // Comet tail
    let tail = null;
    if (def.type === 'comet') {
      const tailGeo = new THREE.ConeGeometry(0.45, 7, 16, 1, true);
      tailGeo.translate(0, 3.5, 0);
      const tailMat = new THREE.MeshBasicMaterial({
        color: 0x9fd4ff, transparent: true, opacity: 0.22,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      tail = new THREE.Mesh(tailGeo, tailMat);
      group.add(tail);
    }

    scene.add(group);
    addOrbitLine(def);

    const rec = {
      def, group, mesh, tiltGroup, tail,
      labelAnchor: group, kind: def.type, visualRadius: r, moons: [],
    };
    bodies.set(def.id, rec);

    // Moons
    if (def.moons) {
      let prevOrbit = 0;
      def.moons.forEach((m, idx) => {
        const mr = Math.max(0.09, bodyRadius(m.radiusKm) * 0.8);
        let orbitR = r * 1.5 + 0.75 + idx * (0.62 + r * 0.3);
        if (def.rings) {
          const ringOuter = r * (def.rings.outerKm / def.radiusKm);
          orbitR = Math.max(orbitR, ringOuter + 0.6 + idx * (0.62 + r * 0.3));
        }
        orbitR = Math.max(orbitR, prevOrbit + mr * 2.2 + 0.25);
        prevOrbit = orbitR;

        const mtex = generateTexture(m.id);
        const mmesh = new THREE.Mesh(
          new THREE.SphereGeometry(mr, 20, 12),
          new THREE.MeshStandardMaterial({ map: mtex, color: mtex ? 0xffffff : m.color, roughness: 0.95 })
        );
        mmesh.userData.bodyId = m.id;
        group.add(mmesh);
        pickables.push(mmesh);

        // moon orbit circle
        const circledPts = [];
        for (let i = 0; i <= 96; i++) {
          const a = (i / 96) * Math.PI * 2;
          circledPts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
        }
        const cg = new THREE.BufferGeometry().setFromPoints(circledPts);
        const cline = new THREE.Line(cg, new THREE.LineBasicMaterial({ color: 0x44505c, transparent: true, opacity: 0.4 }));
        group.add(cline);
        moonOrbitLines.push(cline);

        const phase = [...m.id].reduce((s, c) => s + c.charCodeAt(0), 0) % 360;
        const moonRec = {
          def: m, mesh: mmesh, orbitR, phase: THREE.MathUtils.degToRad(phase),
          parentId: def.id, kind: 'moon', visualRadius: mr, labelAnchor: mmesh,
        };
        rec.moons.push(moonRec);
        bodies.set(m.id, moonRec);
      });
    }

    return rec;
  }

  [...PLANETS, ...SMALL_BODIES, ...FAMOUS_ASTEROIDS].forEach(buildBody);

  // ---- Belts (GPU points: position derived from Kepler-ish circular orbits)
  const beltUniforms = { uDays: { value: 0 } };

  function buildBelt({ innerAU, outerAU, count }, colorA, colorB, ySpread) {
    const aArr = new Float32Array(count);
    const th0 = new Float32Array(count);
    const om = new Float32Array(count);
    const yArr = new Float32Array(count);
    const sz = new Float32Array(count);
    const sh = new Float32Array(count);
    const dummyPos = new Float32Array(count * 3); // required attr

    for (let i = 0; i < count; i++) {
      const aAU = innerAU + Math.pow(Math.random(), 0.8) * (outerAU - innerAU);
      aArr[i] = auToUnits(aAU) * (0.985 + Math.random() * 0.03);
      th0[i] = Math.random() * Math.PI * 2;
      om[i] = (2 * Math.PI) / (365.25 * Math.pow(aAU, 1.5)); // rad/day
      yArr[i] = (Math.random() - 0.5) * ySpread * (0.4 + Math.random());
      sz[i] = 0.6 + Math.random() * Math.random() * 2.4;
      sh[i] = Math.random();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
    g.setAttribute('aA', new THREE.BufferAttribute(aArr, 1));
    g.setAttribute('aTheta0', new THREE.BufferAttribute(th0, 1));
    g.setAttribute('aOmega', new THREE.BufferAttribute(om, 1));
    g.setAttribute('aY', new THREE.BufferAttribute(yArr, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    g.setAttribute('aShade', new THREE.BufferAttribute(sh, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), auToUnits(outerAU) + 10);

    const mat = new THREE.ShaderMaterial({
      uniforms: { uDays: beltUniforms.uDays, uColA: { value: new THREE.Color(colorA) }, uColB: { value: new THREE.Color(colorB) } },
      vertexShader: /* glsl */ `
        attribute float aA, aTheta0, aOmega, aY, aSize, aShade;
        uniform float uDays;
        varying float vShade;
        void main() {
          float th = aTheta0 + aOmega * uDays;
          vec3 p = vec3(cos(th) * aA, aY, sin(th) * aA);
          vShade = aShade;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(aSize * 300.0 / -mv.z, 1.0, 9.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColA, uColB;
        varying float vShade;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.12, d);
          gl_FragColor = vec4(mix(uColA, uColB, vShade) * 1.4, a * 0.95);
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    const pointsObj = new THREE.Points(g, mat);
    scene.add(pointsObj);
    return pointsObj;
  }

  buildBelt(BELTS.main, 0x8a7a64, 0x55504a, 1.6);
  buildBelt(BELTS.kuiper, 0x6a7a8c, 0x4a4658, 7);

  // ---- Per-frame state -----------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const tmpV = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();

  function update(simDate) {
    const jd = julianDate(simDate);
    const T = centuriesSinceJ2000(jd);
    const days = jd - 2451545.0;

    beltUniforms.uDays.value = days;

    for (const [, rec] of bodies) {
      if (rec.kind === 'star') {
        rec.mesh.rotation.y = ((days * 24) / SUN.rotationHours) * Math.PI * 2 * 0.05;
        continue;
      }
      if (rec.kind === 'moon') continue; // handled via parent

      const p = heliocentricPosition(rec.def.elements, T);
      scaleVec(p, rec.group.position);

      // self-rotation
      if (rec.def.rotationHours) {
        rec.mesh.rotation.y = ((days * 24) / rec.def.rotationHours) * Math.PI * 2;
      }

      // moons
      for (const m of rec.moons) {
        const dir = m.def.periodDays < 0 ? -1 : 1;
        const ang = m.phase + dir * ((days / Math.abs(m.def.periodDays)) * Math.PI * 2);
        m.mesh.position.set(Math.cos(ang) * m.orbitR, 0, Math.sin(ang) * m.orbitR);
        m.mesh.rotation.y = -ang; // tidally locked
      }

      // comet tail: point away from sun, fade with distance
      if (rec.tail) {
        const rAU = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
        tmpV.copy(rec.group.position).normalize();
        rec.tail.quaternion.setFromUnitVectors(tmpV2.set(0, 1, 0), tmpV);
        const strength = THREE.MathUtils.clamp(2.2 / rAU, 0, 1);
        rec.tail.material.opacity = 0.3 * strength * strength;
        rec.tail.scale.setScalar(0.4 + strength * 1.4);
        rec.tail.visible = strength > 0.06;
      }
    }
  }

  function getWorldPosition(id, target) {
    const rec = bodies.get(id);
    if (!rec) return null;
    if (rec.kind === 'moon') return rec.mesh.getWorldPosition(target);
    if (rec.kind === 'star') return target.set(0, 0, 0);
    return target.copy(rec.group.position);
  }

  function pick(ndcX, ndcY) {
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
    raycaster.params.Points.threshold = 0;
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.bodyId : null;
  }

  function setOrbitsVisible(v) {
    orbitsVisible = v;
    orbitLines.forEach((l) => (l.visible = v));
    moonOrbitLines.forEach((l) => (l.visible = v));
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  return {
    renderer, scene, camera, controls, bodies,
    update, getWorldPosition, pick, setOrbitsVisible, resize,
    addBody: buildBody,
    AU_KM,
  };
}
