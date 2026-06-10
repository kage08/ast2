import './style.css';
import * as THREE from 'three';
import { createSolarSystem, auToUnits } from './scene.js';
import { pregenerateTextures } from './textures.js';
import { SUN, PLANETS, SMALL_BODIES, FAMOUS_ASTEROIDS, sbdbToElements, AU_KM } from './data/bodies.js';
import { heliocentricPosition, julianDate, centuriesSinceJ2000 } from './orbits.js';

const $ = (sel) => document.querySelector(sel);

// ---- Boot ------------------------------------------------------------------

const bootFill = $('#boot-fill');
const bootStatus = $('#boot-status');

await pregenerateTextures((done, total, id) => {
  bootFill.style.width = `${(done / total) * 100}%`;
  bootStatus.textContent = `GENERATING SURFACES… ${id.toUpperCase()}`;
});

bootStatus.textContent = 'ASSEMBLING SYSTEM…';
await new Promise((r) => requestAnimationFrame(r));

const sys = createSolarSystem($('#scene'));
const { camera, controls, renderer } = sys;

$('#boot').classList.add('done');
setTimeout(() => $('#boot').remove(), 900);

// ---- Time engine -------------------------------------------------------------

const WARPS = [
  { mult: 1, label: 'REAL TIME' },
  { mult: 60, label: '1 MIN / SEC' },
  { mult: 3600, label: '1 HOUR / SEC' },
  { mult: 6 * 3600, label: '6 HOURS / SEC' },
  { mult: 86400, label: '1 DAY / SEC' },
  { mult: 7 * 86400, label: '1 WEEK / SEC' },
  { mult: 30 * 86400, label: '1 MONTH / SEC' },
  { mult: 365 * 86400, label: '1 YEAR / SEC' },
];

const time = {
  simMs: Date.now(),
  warpIndex: 4,
  paused: false,
};

const fmtDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC',
});

function updateClockUI() {
  $('#sim-date').textContent = fmtDate.format(new Date(time.simMs)) + ' UTC';
  $('#sim-speed').textContent = time.paused ? 'PAUSED' : WARPS[time.warpIndex].label;
}

$('#t-slower').addEventListener('click', () => { time.warpIndex = Math.max(0, time.warpIndex - 1); time.paused = false; });
$('#t-faster').addEventListener('click', () => { time.warpIndex = Math.min(WARPS.length - 1, time.warpIndex + 1); time.paused = false; });
$('#t-pause').addEventListener('click', () => { time.paused = !time.paused; $('#t-pause').textContent = time.paused ? '▶' : '❚❚'; });
$('#t-now').addEventListener('click', () => { time.simMs = Date.now(); });

// ---- Selection / camera tracking ---------------------------------------------

const state = {
  selectedId: null,
  trackedId: null,
  flight: null, // { t, dur, fromPos, fromTarget }
  tour: null, // { ids, idx, dwellUntil }
};

const _bodyPos = new THREE.Vector3();
const _prevTracked = new THREE.Vector3();
const _desired = new THREE.Vector3();
const _sunward = new THREE.Vector3();
let hasPrevTracked = false;

function bodyRec(id) { return sys.bodies.get(id); }

function flyTo(id) {
  state.trackedId = id;
  hasPrevTracked = false;
  state.flight = {
    t: 0,
    dur: 1.9,
    fromPos: camera.position.clone(),
    fromTarget: controls.target.clone(),
  };
  $('#tracking').textContent = bodyRec(id).def.name.toUpperCase();
}

function releaseTracking() {
  state.trackedId = null;
  state.flight = null;
  state.tour = null;
  $('#tracking').textContent = 'FREE CAMERA';
}

function select(id, fly = true) {
  state.selectedId = id;
  renderDossier(id);
  highlightNav(id);
  if (fly) flyTo(id);
}

// Picking
let downXY = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downXY = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downXY) return;
  const moved = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]);
  downXY = null;
  if (moved > 5) return; // it was a drag
  const id = sys.pick((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  if (id) select(id);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') releaseTracking();
  if (e.key === ' ') { e.preventDefault(); $('#t-pause').click(); }
});

// Interrupt grand tour on manual input
renderer.domElement.addEventListener('pointerdown', () => { state.tour = null; });

// ---- Grand tour ---------------------------------------------------------------

const TOUR_IDS = ['mercury', 'venus', 'earth', 'mars', 'ceres', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

$('#t-tour').addEventListener('click', () => {
  state.tour = { ids: TOUR_IDS, idx: -1, dwellUntil: 0 };
});

function stepTour(now) {
  const tour = state.tour;
  if (!tour) return;
  if (now < tour.dwellUntil) return;
  tour.idx += 1;
  if (tour.idx >= tour.ids.length) { state.tour = null; return; }
  select(tour.ids[tour.idx]);
  tour.dwellUntil = now + 6500;
}

// ---- Navigator ------------------------------------------------------------------

function navRow(def) {
  const row = document.createElement('button');
  row.className = 'nav-row';
  if (def.hazardous) row.classList.add('hazard');
  row.dataset.id = def.id;
  const dist = def.elements ? `${def.elements.a.toFixed(def.elements.a < 10 ? 2 : 1)} AU` : '';
  const dotColor = def.hazardous ? 0xfc3d21 : def.color ?? 0xffcc66;
  row.innerHTML = `<span class="nav-dot" style="--c:#${dotColor.toString(16).padStart(6, '0')}"></span><span class="nav-name">${def.shortName ?? def.name}</span><span class="nav-dist">${dist}</span>`;
  row.addEventListener('click', () => select(def.id));
  return row;
}

function navSection(title) {
  const h = document.createElement('div');
  h.className = 'nav-section';
  h.textContent = title;
  $('#nav-list').appendChild(h);
  return h;
}

function buildNavigator() {
  const list = $('#nav-list');
  const sections = [
    ['STAR', [SUN]],
    ['PLANETS', PLANETS],
    ['DWARF PLANETS · SMALL BODIES', SMALL_BODIES],
    ['ASTEROID WATCHLIST · NASA', FAMOUS_ASTEROIDS],
  ];
  for (const [title, defs] of sections) {
    navSection(title);
    for (const def of defs) list.appendChild(navRow(def));
  }
}
buildNavigator();

function highlightNav(id) {
  document.querySelectorAll('.nav-row').forEach((r) => r.classList.toggle('active', r.dataset.id === id));
}

$('#nav-collapse').addEventListener('click', () => {
  $('#navigator').classList.toggle('collapsed');
  $('#nav-collapse').textContent = $('#navigator').classList.contains('collapsed') ? '+' : '−';
});

// ---- Dossier ---------------------------------------------------------------------

const DYNAMIC_DEFS = []; // NEOs added at runtime from the NASA feed

function findDef(id) {
  if (id === 'sun') return SUN;
  for (const p of [...PLANETS, ...SMALL_BODIES, ...FAMOUS_ASTEROIDS, ...DYNAMIC_DEFS]) {
    if (p.id === id) return p;
    const m = p.moons?.find((mm) => mm.id === id);
    if (m) return { ...m, type: 'moon', parent: p };
  }
  return null;
}

function renderDossier(id) {
  const def = findDef(id);
  if (!def) return;
  $('#dossier').classList.remove('hidden');
  $('#dossier-type').textContent = (def.type ?? 'object').toUpperCase() + (def.parent ? ` OF ${def.parent.name.toUpperCase()}` : '');
  $('#dossier-name').textContent = def.name;
  $('#dossier-blurb').textContent = def.blurb ?? '';

  const table = $('#dossier-facts');
  table.innerHTML = '';
  const facts = def.facts ?? {
    'MEAN RADIUS': `${def.radiusKm.toLocaleString()} km`,
    'ORBITAL PERIOD': `${Math.abs(def.periodDays).toFixed(2)} days${def.periodDays < 0 ? ' (retrograde)' : ''}`,
    'DISTANCE FROM PARENT': `${def.aKm.toLocaleString()} km`,
  };
  for (const [k, v] of Object.entries(facts)) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${k}</td><td>${v}</td>`;
    table.appendChild(tr);
  }

  const moonsWrap = $('#dossier-moons-wrap');
  const moonsEl = $('#dossier-moons');
  moonsEl.innerHTML = '';
  if (def.moons?.length) {
    moonsWrap.classList.remove('hidden');
    for (const m of def.moons) {
      const b = document.createElement('button');
      b.className = 'moon-chip';
      b.textContent = m.name;
      b.addEventListener('click', () => select(m.id));
      moonsEl.appendChild(b);
    }
  } else {
    moonsWrap.classList.add('hidden');
  }
}

$('#dossier-close').addEventListener('click', () => {
  $('#dossier').classList.add('hidden');
  state.selectedId = null;
  highlightNav(null);
});

// Live distances (true physics-space values, not visual-scale)
const _pa = { x: 0, y: 0, z: 0 };
function trueHelioAU(id, T) {
  const def = findDef(id);
  if (!def) return null;
  if (id === 'sun') return { x: 0, y: 0, z: 0 };
  const host = def.parent ?? def;
  return heliocentricPosition(host.elements, T);
}

function updateLiveDistances() {
  if (!state.selectedId || $('#dossier').classList.contains('hidden')) return;
  const T = centuriesSinceJ2000(julianDate(new Date(time.simMs)));
  const p = trueHelioAU(state.selectedId, T);
  if (!p) return;
  const e = state.selectedId === 'earth' || findDef(state.selectedId)?.parent?.id === 'earth'
    ? p
    : heliocentricPosition(PLANETS[2].elements, T);
  const rSun = Math.hypot(p.x, p.y, p.z);
  const rEarth = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z);
  $('#live-sun').textContent = `${rSun.toFixed(3)} AU · ${(rSun * AU_KM / 1e6).toFixed(1)}M km`;
  $('#live-earth').textContent = state.selectedId === 'earth'
    ? '—'
    : `${rEarth.toFixed(3)} AU · ${(rEarth * AU_KM / 1e6).toFixed(1)}M km`;
  void _pa;
}

// ---- Labels -------------------------------------------------------------------------

const labelLayer = $('#labels');
const labels = [];

function makeLabel(id, name, cls) {
  const el = document.createElement('button');
  el.className = `body-label ${cls}`;
  el.textContent = name.toUpperCase();
  el.addEventListener('click', () => select(id));
  labelLayer.appendChild(el);
  labels.push({ id, el });
}

makeLabel('sun', 'Sun', 'lbl-star');
for (const p of PLANETS) {
  makeLabel(p.id, p.name, 'lbl-planet');
  p.moons?.forEach((m) => makeLabel(m.id, m.name, 'lbl-moon'));
}
for (const s of SMALL_BODIES) {
  makeLabel(s.id, s.name, 'lbl-small');
  s.moons?.forEach((m) => makeLabel(m.id, m.name, 'lbl-moon'));
}
for (const a of FAMOUS_ASTEROIDS) {
  makeLabel(a.id, a.shortName ?? a.name, a.hazardous ? 'lbl-neo hazard' : 'lbl-neo');
  a.moons?.forEach((m) => makeLabel(m.id, m.name, 'lbl-moon'));
}

const _lv = new THREE.Vector3();
const _camDir = new THREE.Vector3();

function updateLabels() {
  if (!optLabels.checked) return;
  camera.getWorldDirection(_camDir);
  for (const { id, el } of labels) {
    const rec = bodyRec(id);
    sys.getWorldPosition(id, _lv);

    // Moon labels only near their parent
    if (rec.kind === 'moon') {
      const parentRec = bodyRec(rec.parentId);
      const distToParent = camera.position.distanceTo(parentRec.group.position);
      if (distToParent > Math.max(parentRec.visualRadius * 26, 22)) { el.style.display = 'none'; continue; }
    }

    const toBody = _lv.clone().sub(camera.position);
    if (toBody.dot(_camDir) < 0) { el.style.display = 'none'; continue; }

    const dist = toBody.length();
    _lv.project(camera);
    if (Math.abs(_lv.x) > 1.05 || Math.abs(_lv.y) > 1.05) { el.style.display = 'none'; continue; }

    el.style.display = 'block';
    const x = (_lv.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-_lv.y * 0.5 + 0.5) * window.innerHeight;
    // offset above the body by its projected radius
    const projR = (rec.visualRadius / dist) * (window.innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y - projR - 6}px)`;
    el.classList.toggle('selected', id === state.selectedId);
  }
}

// ---- Options -----------------------------------------------------------------------

const optOrbits = $('#opt-orbits');
const optLabels = $('#opt-labels');
optOrbits.addEventListener('change', () => sys.setOrbitsVisible(optOrbits.checked));
optLabels.addEventListener('change', () => {
  labelLayer.style.display = optLabels.checked ? 'block' : 'none';
});

// ---- NASA NEO live feed: click any entry to spawn + track it -------------------------

const NASA_KEY = 'DEMO_KEY'; // swap for a free key from api.nasa.gov for higher limits
let neoSectionAdded = false;

function fmtDia(m) {
  return m < 1000 ? `${m.toFixed(0)} m` : `${(m / 1000).toFixed(2)} km`;
}

function addNEODef(def) {
  DYNAMIC_DEFS.push(def);
  sys.addBody(def);
  makeLabel(def.id, def.shortName, def.hazardous ? 'lbl-neo hazard' : 'lbl-neo');
  if (!neoSectionAdded) { navSection('LIVE NEO TRACKS'); neoSectionAdded = true; }
  $('#nav-list').appendChild(navRow(def));
}

function saveTrackedNEOs() {
  try { localStorage.setItem('orrery-neos', JSON.stringify(DYNAMIC_DEFS)); } catch { /* private mode */ }
}

function restoreTrackedNEOs() {
  try {
    const saved = JSON.parse(localStorage.getItem('orrery-neos') ?? '[]');
    saved.forEach(addNEODef);
  } catch { /* corrupt entry — start fresh */ }
}

/** Fetch full orbital data for a NEO and add it to the 3D scene. */
async function trackNEO(neo, rowEl) {
  const id = `neo-${neo.id}`;
  if (findDef(id)) { select(id); return; }

  rowEl.classList.add('loading');
  try {
    const res = await fetch(`https://api.nasa.gov/neo/rest/v1/neo/${neo.id}?api_key=${NASA_KEY}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();
    const od = d.orbital_data;
    const ca = d.close_approach_data?.find((c) => c.orbit_body === 'Earth' && new Date(c.close_approach_date) >= new Date(Date.now() - 86400e3 * 2)) ?? d.close_approach_data?.[0];

    const diaKm = (d.estimated_diameter.kilometers.estimated_diameter_min + d.estimated_diameter.kilometers.estimated_diameter_max) / 2;
    const def = {
      id,
      name: d.name.replace(/[()]/g, ''),
      shortName: d.name.replace(/[()]/g, ''),
      type: 'near-earth asteroid',
      hazardous: d.is_potentially_hazardous_asteroid,
      color: d.is_potentially_hazardous_asteroid ? 0x8a4a3c : 0x7d7264,
      radiusKm: Math.max(diaKm / 2, 0.01),
      rotationHours: 6 + (parseInt(neo.id.slice(-2), 10) % 20),
      axialTilt: 0,
      elements: sbdbToElements({
        a: parseFloat(od.semi_major_axis),
        e: parseFloat(od.eccentricity),
        i: parseFloat(od.inclination),
        om: parseFloat(od.ascending_node_longitude),
        w: parseFloat(od.perihelion_argument),
        ma: parseFloat(od.mean_anomaly),
        n: parseFloat(od.mean_motion),
        epochJD: parseFloat(od.epoch_osculation),
      }),
      blurb: `${od.orbit_class?.orbit_class_description ?? 'Near-Earth object'}. Spawned live from NASA's NeoWs database${d.is_potentially_hazardous_asteroid ? ' — flagged potentially hazardous' : ''}.`,
      facts: {
        'EST. DIAMETER': `${fmtDia(d.estimated_diameter.meters.estimated_diameter_min)} – ${fmtDia(d.estimated_diameter.meters.estimated_diameter_max)}`,
        'ORBITAL PERIOD': `${parseFloat(od.orbital_period).toFixed(0)} days`,
        'ORBIT CLASS': od.orbit_class?.orbit_class_type ?? '—',
        'CLOSE APPROACH': ca ? `${ca.close_approach_date} · ${parseFloat(ca.miss_distance.lunar).toFixed(1)} LD` : '—',
        'REL. VELOCITY': ca ? `${parseFloat(ca.relative_velocity.kilometers_per_second).toFixed(1)} km/s` : '—',
        'HAZARDOUS': d.is_potentially_hazardous_asteroid ? 'YES — PHA' : 'No',
        'FIRST OBSERVED': od.first_observation_date ?? '—',
      },
    };

    addNEODef(def);
    saveTrackedNEOs();

    rowEl.classList.add('tracked');
    rowEl.querySelector('.neo-track').textContent = 'TRACKED ●';
    select(id);
  } catch (err) {
    rowEl.classList.add('error');
    rowEl.querySelector('.neo-stats').innerHTML = `<span>ORBIT FETCH FAILED — ${String(err.message ?? err).toUpperCase()}</span>`;
  } finally {
    rowEl.classList.remove('loading');
  }
}

async function loadNEOs() {
  const list = $('#neo-list');
  const today = new Date().toISOString().slice(0, 10);
  $('#neo-date').textContent = today;
  try {
    const res = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${NASA_KEY}`
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const neos = (data.near_earth_objects?.[today] ?? [])
      .map((n) => {
        const ca = n.close_approach_data?.[0];
        return {
          id: n.id,
          name: n.name.replace(/[()]/g, ''),
          dia: (n.estimated_diameter.meters.estimated_diameter_min + n.estimated_diameter.meters.estimated_diameter_max) / 2,
          ld: ca ? parseFloat(ca.miss_distance.lunar) : null,
          vel: ca ? parseFloat(ca.relative_velocity.kilometers_per_second) : null,
          hazard: n.is_potentially_hazardous_asteroid,
        };
      })
      .sort((a, b) => (a.ld ?? 1e9) - (b.ld ?? 1e9))
      .slice(0, 8);

    if (!neos.length) {
      list.innerHTML = '<div class="neo-loading">NO CLOSE APPROACHES TODAY</div>';
      return;
    }
    $('#neo-dot').classList.add('on');
    list.innerHTML = '';
    for (const n of neos) {
      const row = document.createElement('button');
      const already = !!findDef(`neo-${n.id}`);
      row.className = `neo-row ${n.hazard ? 'hazard' : ''} ${already ? 'tracked' : ''}`;
      row.title = 'Click to spawn & track in 3D';
      row.innerHTML = `
        <div class="neo-name">${n.hazard ? '⚠ ' : ''}${n.name}<span class="neo-track">${already ? 'TRACKED ●' : 'TRACK ▸'}</span></div>
        <div class="neo-stats">
          <span>Ø ${fmtDia(n.dia)}</span>
          <span>${n.ld != null ? n.ld.toFixed(1) + ' LD' : '—'}</span>
          <span>${n.vel != null ? n.vel.toFixed(1) + ' km/s' : '—'}</span>
        </div>`;
      row.addEventListener('click', () => trackNEO(n, row));
      list.appendChild(row);
    }
  } catch (err) {
    list.innerHTML = `<div class="neo-loading">FEED OFFLINE — ${String(err.message ?? err).toUpperCase()}<br/>(rate-limited DEMO_KEY — retrying in 2 min)</div>`;
    setTimeout(loadNEOs, 120000);
  }
}
restoreTrackedNEOs();
loadNEOs();

// Debug / scripting handle
window.__orrery = { trackNEO, loadNEOs, select, sys };

// ---- Main loop -------------------------------------------------------------------------

const clock = new THREE.Clock();
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1);
  const now = performance.now();

  if (!time.paused) time.simMs += dt * 1000 * WARPS[time.warpIndex].mult;

  sys.update(new Date(time.simMs));
  stepTour(now);

  // Camera flight / tracking
  if (state.trackedId) {
    const rec = bodyRec(state.trackedId);
    sys.getWorldPosition(state.trackedId, _bodyPos);

    if (state.flight) {
      const f = state.flight;
      f.t += dt;
      const k = easeInOut(Math.min(f.t / f.dur, 1));
      const viewDist = Math.max(rec.visualRadius * 5.5, rec.visualRadius + 1.6);
      _desired.copy(camera.position).sub(controls.target).normalize();
      if (_desired.lengthSq() < 0.5) _desired.set(0.5, 0.4, 1).normalize();
      // Approach from the sunlit side so we never arrive at a dark disc
      if (_bodyPos.lengthSq() > 1) {
        _sunward.copy(_bodyPos).multiplyScalar(-1).normalize();
        _desired.lerp(_sunward, 0.6).normalize();
      }
      _desired.multiplyScalar(viewDist).add(_bodyPos);
      _desired.y += viewDist * 0.18;
      camera.position.lerpVectors(f.fromPos, _desired, k);
      controls.target.lerpVectors(f.fromTarget, _bodyPos, k);
      if (f.t >= f.dur) { state.flight = null; hasPrevTracked = false; }
    } else {
      // follow: translate camera with body
      if (hasPrevTracked) {
        const dx = _bodyPos.x - _prevTracked.x;
        const dy = _bodyPos.y - _prevTracked.y;
        const dz = _bodyPos.z - _prevTracked.z;
        camera.position.x += dx; camera.position.y += dy; camera.position.z += dz;
        controls.target.copy(_bodyPos);
      }
      _prevTracked.copy(_bodyPos);
      hasPrevTracked = true;
    }
  }

  controls.update();
  updateLabels();
  updateClockUI();
  updateLiveDistances();
  renderer.render(sys.scene, camera);
}

window.addEventListener('resize', () => sys.resize());
frame();

// Opening shot: drift in, then settle
select('earth', false);
flyTo('saturn');
setTimeout(() => { if (!state.tour && state.trackedId === 'saturn') select('saturn', false); }, 2000);
void auToUnits;
