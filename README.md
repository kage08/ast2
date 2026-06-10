# ORRERY — Solar System Explorer

An immersive, interactive 3D model of the solar system in the browser: the Sun, all
8 planets, 19 major moons, 5 dwarf planets, Vesta, Halley's Comet, a 9,000-particle
asteroid belt, and the Kuiper Belt — wrapped in a mission-control HUD.

![stack](https://img.shields.io/badge/three.js-WebGL-black) ![stack](https://img.shields.io/badge/vite-vanilla%20JS-646cff)

## Running it

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`).

## Controls

| Action | Input |
| --- | --- |
| Orbit camera | drag |
| Zoom | scroll |
| Track a body | click it (in 3D, label, or navigator) |
| Release tracking | `Esc` |
| Pause / play time | `Space` or ❚❚ |
| Time warp | ◀◀ / ▶▶ (real-time up to 1 year/sec) |
| Jump to real time | NOW |
| Autopilot flyby of every planet | GRAND TOUR |

## NASA data sources

- **Planet positions** are propagated from JPL's *Keplerian Elements for Approximate
  Positions of the Major Planets* (E.M. Standish, valid 1800–2050 AD) — the simulation
  date maps to true heliocentric ecliptic coordinates.
- **Physical data** (radii, gravity, temperatures, day lengths, moon counts) come from
  the NASA Planetary Fact Sheets (`nssdc.gsfc.nasa.gov`).
- **Dwarf planets / small bodies** use orbital elements from JPL's Small-Body Database.
- **Near-Earth Objects panel** queries NASA's live NeoWs API (`api.nasa.gov`) for
  today's close approaches, sorted by miss distance in lunar distances. It ships with
  `DEMO_KEY`; drop your own free key into `src/main.js` (`NASA_KEY`) for higher rate limits.

## Individual asteroid tracking

- **Live NEO tracking** — click any entry in the Near-Earth Objects panel to fetch its
  full osculating orbital elements from NeoWs, spawn it into the 3D scene with its own
  orbit line (red for potentially hazardous), and fly the camera to it. Tracked NEOs
  are persisted in `localStorage` and restored on reload.
- **Asteroid watchlist** — seven NASA-mission asteroids are built in with accurate JPL
  Small-Body Database elements: Bennu (OSIRIS-REx), Apophis (2029 flyby), Eros (NEAR),
  Ryugu and Itokawa (Hayabusa), Psyche (metal world), and Didymos + Dimorphos (DART).
  Each carries mission facts and an irregular ellipsoid shape where known.

## Notes on scale

True scale is unusable on a screen (the Sun would be sub-pixel from Neptune), so
distances are compressed with a power law and radii with a separate one — orbital
shapes, inclinations, eccentricities, periods, and the simulation clock remain truthful.

All planet surfaces are procedurally generated on `<canvas>` at boot (seeded fBm noise:
gas-giant banding, cratered regolith, Earth continents, Saturn's ring gaps) — no texture
downloads, fully self-contained.
