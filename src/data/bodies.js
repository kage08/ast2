// Orbital elements: JPL "Keplerian Elements for Approximate Positions of the
// Major Planets" (Table 1, valid 1800 AD – 2050 AD), epoch J2000.
// Physical data: NASA Planetary Fact Sheets (nssdc.gsfc.nasa.gov/planetary/factsheet).
//
// Units: a in AU (+ centennial rate AU/cy), angles in degrees (+ deg/cy),
// radius in km, rotation period in hours (negative = retrograde),
// axial tilt in degrees.

export const AU_KM = 149597870.7;

export const SUN = {
  id: 'sun',
  name: 'Sun',
  type: 'star',
  radiusKm: 695700,
  rotationHours: 609.12, // ~25.38 days at equator
  blurb:
    'A G2V main-sequence star holding 99.86% of the solar system\u2019s mass. Core fusion converts ~600 million tons of hydrogen to helium every second.',
  facts: {
    'MASS': '1.989 × 10³⁰ kg',
    'SURFACE TEMP': '5,772 K',
    'CORE TEMP': '~15,700,000 K',
    'AGE': '~4.6 billion years',
    'SPECTRAL CLASS': 'G2V',
  },
};

export const PLANETS = [
  {
    id: 'mercury',
    name: 'Mercury',
    type: 'planet',
    color: 0x9c8e82,
    radiusKm: 2439.7,
    rotationHours: 1407.6,
    axialTilt: 0.034,
    elements: { a: 0.38709927, aDot: 0.00000037, e: 0.20563593, eDot: 0.00001906, I: 7.00497902, IDot: -0.00594749, L: 252.2503235, LDot: 149472.67411175, peri: 77.45779628, periDot: 0.16047689, node: 48.33076593, nodeDot: -0.12534081 },
    blurb:
      'The smallest planet and closest to the Sun. A year here lasts 88 Earth days, but one solar day stretches 176 \u2014 longer than its year.',
    facts: {
      'MEAN DISTANCE': '57.9 million km (0.39 AU)',
      'ORBITAL PERIOD': '88.0 days',
      'DAY LENGTH': '4,222.6 hours',
      'GRAVITY': '3.7 m/s²',
      'TEMP RANGE': '−173 °C to 427 °C',
      'MOONS': '0',
    },
  },
  {
    id: 'venus',
    name: 'Venus',
    type: 'planet',
    color: 0xe6c98f,
    radiusKm: 6051.8,
    rotationHours: -5832.5,
    axialTilt: 177.4,
    elements: { a: 0.72333566, aDot: 0.0000039, e: 0.00677672, eDot: -0.00004107, I: 3.39467605, IDot: -0.0007889, L: 181.9790995, LDot: 58517.81538729, peri: 131.60246718, periDot: 0.00268329, node: 76.67984255, nodeDot: -0.27769418 },
    blurb:
      'A runaway-greenhouse world hotter than Mercury, crushed under 92 bars of CO\u2082 and wrapped in sulfuric-acid clouds. It spins backwards, slowly.',
    facts: {
      'MEAN DISTANCE': '108.2 million km (0.72 AU)',
      'ORBITAL PERIOD': '224.7 days',
      'DAY LENGTH': '2,802 hours (retrograde)',
      'GRAVITY': '8.9 m/s²',
      'SURFACE TEMP': '464 °C',
      'PRESSURE': '92 bar',
      'MOONS': '0',
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    type: 'planet',
    color: 0x4f7cba,
    radiusKm: 6371.0,
    rotationHours: 23.9345,
    axialTilt: 23.44,
    elements: { a: 1.00000261, aDot: 0.00000562, e: 0.01671123, eDot: -0.00004392, I: -0.00001531, IDot: -0.01294668, L: 100.46457166, LDot: 35999.37244981, peri: 102.93768193, periDot: 0.32327364, node: 0.0, nodeDot: 0.0 },
    blurb:
      'The only known world with liquid surface oceans and life. 71% water-covered, shielded by a magnetic field and a 21% oxygen atmosphere.',
    facts: {
      'MEAN DISTANCE': '149.6 million km (1 AU)',
      'ORBITAL PERIOD': '365.25 days',
      'DAY LENGTH': '23.93 hours',
      'GRAVITY': '9.8 m/s²',
      'MEAN TEMP': '15 °C',
      'MOONS': '1',
    },
    moons: [
      {
        id: 'moon',
        name: 'Moon',
        radiusKm: 1737.4,
        aKm: 384400,
        periodDays: 27.322,
        color: 0xb8b5ad,
        blurb: 'Formed from giant-impact debris ~4.5 Gyr ago. Tidally locked; it stabilizes Earth\u2019s axial wobble.',
      },
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    type: 'planet',
    color: 0xc1633e,
    radiusKm: 3389.5,
    rotationHours: 24.6229,
    axialTilt: 25.19,
    elements: { a: 1.52371034, aDot: 0.00001847, e: 0.0933941, eDot: 0.00007882, I: 1.84969142, IDot: -0.00813131, L: -4.55343205, LDot: 19140.30268499, peri: -23.94362959, periDot: 0.44441088, node: 49.55953891, nodeDot: -0.29257343 },
    blurb:
      'The rust-red desert world. Home to Olympus Mons (21 km high) and Valles Marineris \u2014 a canyon as long as the continental United States.',
    facts: {
      'MEAN DISTANCE': '228 million km (1.52 AU)',
      'ORBITAL PERIOD': '687.0 days',
      'DAY LENGTH': '24.66 hours',
      'GRAVITY': '3.7 m/s²',
      'MEAN TEMP': '−65 °C',
      'MOONS': '2',
    },
    moons: [
      { id: 'phobos', name: 'Phobos', radiusKm: 11.3, aKm: 9376, periodDays: 0.319, color: 0x8a7a6d, blurb: 'Spirals inward ~1.8 m per century; doomed to break apart or impact Mars in ~50 Myr.' },
      { id: 'deimos', name: 'Deimos', radiusKm: 6.2, aKm: 23463, periodDays: 1.263, color: 0x9c8d80, blurb: 'A lumpy captured-asteroid candidate just 12.4 km across.' },
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'planet',
    color: 0xc8a47c,
    radiusKm: 69911,
    rotationHours: 9.925,
    axialTilt: 3.13,
    elements: { a: 5.202887, aDot: -0.00011607, e: 0.04838624, eDot: -0.00013253, I: 1.30439695, IDot: -0.00183714, L: 34.39644051, LDot: 3034.74612775, peri: 14.72847983, periDot: 0.21252668, node: 100.47390909, nodeDot: 0.20469106 },
    blurb:
      'The giant: 2.5× the mass of every other planet combined. The Great Red Spot is a storm wider than Earth that has raged for centuries.',
    facts: {
      'MEAN DISTANCE': '778.5 million km (5.20 AU)',
      'ORBITAL PERIOD': '4,333 days (11.9 yr)',
      'DAY LENGTH': '9.93 hours',
      'GRAVITY': '23.1 m/s²',
      'MEAN TEMP': '−110 °C (cloud tops)',
      'MOONS': '95 confirmed',
    },
    moons: [
      { id: 'io', name: 'Io', radiusKm: 1821.6, aKm: 421800, periodDays: 1.769, color: 0xd9c356, blurb: 'The most volcanically active body known \u2014 hundreds of erupting volcanoes, squeezed by Jovian tides.' },
      { id: 'europa', name: 'Europa', radiusKm: 1560.8, aKm: 671100, periodDays: 3.551, color: 0xc7b9a4, blurb: 'An ice shell over a global salty ocean with more water than all of Earth\u2019s seas. Prime astrobiology target.' },
      { id: 'ganymede', name: 'Ganymede', radiusKm: 2631.2, aKm: 1070400, periodDays: 7.155, color: 0x9a8f80, blurb: 'The largest moon in the solar system \u2014 bigger than Mercury \u2014 and the only one with its own magnetic field.' },
      { id: 'callisto', name: 'Callisto', radiusKm: 2410.3, aKm: 1882700, periodDays: 16.689, color: 0x7d7468, blurb: 'The most heavily cratered object known; an ancient, battered surface ~4 Gyr old.' },
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    type: 'planet',
    color: 0xd8c08a,
    radiusKm: 58232,
    rotationHours: 10.656,
    axialTilt: 26.73,
    rings: { innerKm: 74500, outerKm: 140220 },
    elements: { a: 9.53667594, aDot: -0.0012506, e: 0.05386179, eDot: -0.00050991, I: 2.48599187, IDot: 0.00193609, L: 49.95424423, LDot: 1222.49362201, peri: 92.59887831, periDot: -0.41897216, node: 113.66242448, nodeDot: -0.28867794 },
    blurb:
      'The ringed jewel. Its rings span 280,000 km yet average only ~10 meters thick \u2014 countless shards of nearly pure water ice.',
    facts: {
      'MEAN DISTANCE': '1.43 billion km (9.5 AU)',
      'ORBITAL PERIOD': '10,759 days (29.4 yr)',
      'DAY LENGTH': '10.66 hours',
      'GRAVITY': '9.0 m/s²',
      'DENSITY': '0.687 g/cm³ (floats!)',
      'MOONS': '274 confirmed',
    },
    moons: [
      { id: 'titan', name: 'Titan', radiusKm: 2574.7, aKm: 1221870, periodDays: 15.945, color: 0xc9963f, blurb: 'A thick nitrogen atmosphere and lakes of liquid methane. The only moon with weather and rain.' },
      { id: 'enceladus', name: 'Enceladus', radiusKm: 252.1, aKm: 238040, periodDays: 1.37, color: 0xe8eef0, blurb: 'Geysers at its south pole vent ocean water into space, feeding Saturn\u2019s E ring.' },
      { id: 'rhea', name: 'Rhea', radiusKm: 763.8, aKm: 527070, periodDays: 4.518, color: 0xb5b0a6, blurb: 'Saturn\u2019s second-largest moon, an ice-rock world dusted with craters.' },
      { id: 'iapetus', name: 'Iapetus', radiusKm: 734.5, aKm: 3560840, periodDays: 79.33, color: 0x8c8275, blurb: 'Two-toned: one hemisphere coal-dark, the other bright ice, with a bizarre equatorial ridge.' },
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    type: 'planet',
    color: 0x9fd6d9,
    radiusKm: 25362,
    rotationHours: -17.24,
    axialTilt: 97.77,
    rings: { innerKm: 41837, outerKm: 51149 },
    elements: { a: 19.18916464, aDot: -0.00196176, e: 0.04725744, eDot: -0.00004397, I: 0.77263783, IDot: -0.00242939, L: 313.23810451, LDot: 428.48202785, peri: 170.9542763, periDot: 0.40805281, node: 74.01692503, nodeDot: 0.04240589 },
    blurb:
      'An ice giant knocked onto its side \u2014 it rolls around the Sun with a 98° tilt, giving each pole 42 years of daylight then 42 of night.',
    facts: {
      'MEAN DISTANCE': '2.87 billion km (19.2 AU)',
      'ORBITAL PERIOD': '30,687 days (84 yr)',
      'DAY LENGTH': '17.24 hours (retrograde)',
      'GRAVITY': '8.7 m/s²',
      'MEAN TEMP': '−195 °C',
      'MOONS': '28 known',
    },
    moons: [
      { id: 'titania', name: 'Titania', radiusKm: 788.9, aKm: 436300, periodDays: 8.706, color: 0xa8a39b, blurb: 'Uranus\u2019 largest moon, scarred by enormous fault canyons.' },
      { id: 'miranda', name: 'Miranda', radiusKm: 235.8, aKm: 129900, periodDays: 1.413, color: 0xb9b4ac, blurb: 'A patchwork moon with Verona Rupes \u2014 a 20 km cliff, the tallest known in the solar system.' },
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    type: 'planet',
    color: 0x4f74d4,
    radiusKm: 24622,
    rotationHours: 16.11,
    axialTilt: 28.32,
    elements: { a: 30.06992276, aDot: 0.00026291, e: 0.00859048, eDot: 0.00005105, I: 1.77004347, IDot: 0.00035372, L: -55.12002969, LDot: 218.45945325, peri: 44.96476227, periDot: -0.32241464, node: 131.78422574, nodeDot: -0.00508664 },
    blurb:
      'The windiest world \u2014 supersonic jets reach 2,100 km/h. Found in 1846 by mathematics before telescopes, from wobbles in Uranus\u2019 orbit.',
    facts: {
      'MEAN DISTANCE': '4.5 billion km (30.1 AU)',
      'ORBITAL PERIOD': '60,190 days (164.8 yr)',
      'DAY LENGTH': '16.11 hours',
      'GRAVITY': '11.0 m/s²',
      'MEAN TEMP': '−200 °C',
      'MOONS': '16 known',
    },
    moons: [
      { id: 'triton', name: 'Triton', radiusKm: 1353.4, aKm: 354760, periodDays: -5.877, color: 0xc4b8c9, blurb: 'Orbits backwards \u2014 a captured Kuiper Belt object with nitrogen geysers, slowly spiraling toward destruction.' },
    ],
  },
];

// Dwarf planets & famous small bodies. Elements approximated at J2000-ish epochs (JPL SBDB).
export const SMALL_BODIES = [
  {
    id: 'pluto',
    name: 'Pluto',
    type: 'dwarf planet',
    color: 0xcaa688,
    radiusKm: 1188.3,
    rotationHours: -153.29,
    axialTilt: 122.5,
    elements: { a: 39.48211675, aDot: -0.00031596, e: 0.2488273, eDot: 0.0000517, I: 17.14001206, IDot: 0.00004818, L: 238.92903833, LDot: 145.20780515, peri: 224.06891629, periDot: -0.04062942, node: 110.30393684, nodeDot: -0.01183482 },
    blurb:
      'The king of the Kuiper Belt, with nitrogen glaciers, water-ice mountains, and a heart-shaped plain (Sputnik Planitia). Visited by New Horizons in 2015.',
    facts: {
      'MEAN DISTANCE': '5.9 billion km (39.5 AU)',
      'ORBITAL PERIOD': '90,560 days (248 yr)',
      'GRAVITY': '0.62 m/s²',
      'MEAN TEMP': '−229 °C',
      'MOONS': '5 (Charon largest)',
    },
    moons: [
      { id: 'charon', name: 'Charon', radiusKm: 606, aKm: 19596, periodDays: 6.387, color: 0x9b9189, blurb: 'Half Pluto\u2019s size \u2014 the pair orbit a point in open space, a true binary system.' },
    ],
  },
  {
    id: 'ceres',
    name: 'Ceres',
    type: 'dwarf planet',
    color: 0x8f8a80,
    radiusKm: 469.7,
    rotationHours: 9.07,
    axialTilt: 4,
    elements: { a: 2.7658, aDot: 0, e: 0.0785, eDot: 0, I: 10.587, IDot: 0, L: 153.989, LDot: 78.1937, peri: 73.92, periDot: 0, node: 80.27, nodeDot: 0 },
    blurb:
      'The largest object in the asteroid belt \u2014 1/3 of its total mass. Bright salt deposits in Occator crater hint at briny water below.',
    facts: {
      'MEAN DISTANCE': '414 million km (2.77 AU)',
      'ORBITAL PERIOD': '1,682 days (4.6 yr)',
      'DISCOVERED': '1801 — Giuseppe Piazzi',
      'VISITED BY': 'Dawn (2015–2018)',
    },
  },
  {
    id: 'vesta',
    name: 'Vesta',
    type: 'asteroid',
    color: 0xa39a8b,
    radiusKm: 262.7,
    rotationHours: 5.342,
    axialTilt: 29,
    elements: { a: 2.3615, aDot: 0, e: 0.0887, eDot: 0, I: 7.1417, IDot: 0, L: 103.81, LDot: 99.1888, peri: 151.19, periDot: 0, node: 103.85, nodeDot: 0 },
    blurb:
      'The brightest asteroid \u2014 sometimes visible to the naked eye. A giant impact at its south pole flung debris that still falls to Earth as HED meteorites.',
    facts: {
      'MEAN DISTANCE': '353 million km (2.36 AU)',
      'ORBITAL PERIOD': '1,325 days (3.6 yr)',
      'DISCOVERED': '1807 — Heinrich Olbers',
      'VISITED BY': 'Dawn (2011–2012)',
    },
  },
  {
    id: 'eris',
    name: 'Eris',
    type: 'dwarf planet',
    color: 0xd8d4cc,
    radiusKm: 1163,
    rotationHours: 25.9,
    axialTilt: 78,
    elements: { a: 67.86, aDot: 0, e: 0.4361, eDot: 0, I: 44.04, IDot: 0, L: 230.0, LDot: 64.4, peri: 151.59, periDot: 0, node: 35.95, nodeDot: 0 },
    blurb:
      'More massive than Pluto \u2014 its 2005 discovery forced the IAU to define \u201cplanet\u201d and triggered Pluto\u2019s reclassification. Orbits out to 97.5 AU.',
    facts: {
      'MEAN DISTANCE': '10.1 billion km (67.9 AU)',
      'ORBITAL PERIOD': '~204,000 days (559 yr)',
      'DISCOVERED': '2005 — Brown, Trujillo, Rabinowitz',
      'MOONS': '1 (Dysnomia)',
    },
  },
  {
    id: 'makemake',
    name: 'Makemake',
    type: 'dwarf planet',
    color: 0xc99a78,
    radiusKm: 715,
    rotationHours: 22.83,
    axialTilt: 0,
    elements: { a: 45.43, aDot: 0, e: 0.1626, eDot: 0, I: 28.98, IDot: 0, L: 85.0, LDot: 117.6, peri: 296.53, periDot: 0, node: 79.62, nodeDot: 0 },
    blurb:
      'A reddish Kuiper Belt world coated in frozen methane and ethane, named for the creator deity of Rapa Nui (Easter Island).',
    facts: {
      'MEAN DISTANCE': '6.8 billion km (45.4 AU)',
      'ORBITAL PERIOD': '~111,800 days (306 yr)',
      'DISCOVERED': '2005 — Palomar Observatory',
      'MOONS': '1 (MK2)',
    },
  },
  {
    id: 'haumea',
    name: 'Haumea',
    type: 'dwarf planet',
    color: 0xd6d9de,
    radiusKm: 780,
    rotationHours: 3.92,
    axialTilt: 0,
    ellipsoid: [1, 0.52, 0.8],
    elements: { a: 43.0, aDot: 0, e: 0.1949, eDot: 0, I: 28.21, IDot: 0, L: 240.0, LDot: 127.7, peri: 240.58, periDot: 0, node: 122.16, nodeDot: 0 },
    blurb:
      'Spins every 3.9 hours \u2014 so fast it has stretched into an egg shape. Has two moons and, uniquely among dwarf planets, a ring.',
    facts: {
      'MEAN DISTANCE': '6.4 billion km (43 AU)',
      'ORBITAL PERIOD': '~103,700 days (284 yr)',
      'SHAPE': 'Triaxial ellipsoid',
      'MOONS': '2 (Hiʻiaka, Namaka)',
    },
  },
  {
    id: 'halley',
    name: "Halley's Comet",
    type: 'comet',
    color: 0xbcd4e2,
    radiusKm: 5.5,
    rotationHours: 52.8,
    axialTilt: 0,
    elements: { a: 17.834, aDot: 0, e: 0.96714, eDot: 0, I: 162.26, IDot: 0, L: 153.0, LDot: 477.18, peri: 172.83, periDot: 0, node: 58.42, nodeDot: 0 },
    blurb:
      'The famous periodic comet, returning every ~76 years. Its retrograde orbit dives from beyond Neptune to inside Venus. Next perihelion: 2061.',
    facts: {
      'PERIHELION': '0.586 AU',
      'APHELION': '35.08 AU',
      'PERIOD': '~76 years',
      'LAST SEEN': '1986 · NEXT: 2061',
      'NUCLEUS': '15 × 8 km, darker than coal',
    },
  },
];

/**
 * Convert JPL SBDB / NeoWs osculating elements (epoch JD, mean anomaly, mean
 * motion in deg/day) into the J2000-referenced format used by orbits.js.
 */
export function sbdbToElements({ a, e, i, om, w, ma, n, epochJD }) {
  const peri = om + w; // longitude of perihelion
  const L0 = ma + n * (2451545.0 - epochJD) + peri; // mean longitude at J2000
  return {
    a, aDot: 0,
    e, eDot: 0,
    I: i, IDot: 0,
    L: L0, LDot: n * 36525, // deg per century
    peri, periDot: 0,
    node: om, nodeDot: 0,
  };
}

// NASA-mission asteroid watchlist. Elements from JPL SBDB API (ssd-api.jpl.nasa.gov).
export const FAMOUS_ASTEROIDS = [
  {
    id: 'bennu',
    name: '101955 Bennu',
    shortName: 'Bennu',
    type: 'near-earth asteroid',
    color: 0x4a4640,
    radiusKm: 0.245,
    rotationHours: 4.296,
    axialTilt: 178,
    ellipsoid: [1, 0.94, 1],
    elements: sbdbToElements({ a: 1.13, e: 0.204, i: 6.03, om: 2.06, w: 66.2, ma: 102, n: 0.824, epochJD: 2455562.5 }),
    blurb:
      'A rubble-pile NEO sampled by OSIRIS-REx, which returned 121 g of pristine carbon-rich material to Earth in 2023. Tiny impact odds in 2182 made it the most closely studied hazardous asteroid.',
    facts: {
      'DIAMETER': '~490 m',
      'ORBITAL PERIOD': '437 days (1.2 yr)',
      'MISSION': 'OSIRIS-REx sample return',
      'SAMPLE RETURNED': 'Sep 24, 2023 — 121.6 g',
      'HAZARD RATING': '1-in-2,700 (year 2182)',
    },
  },
  {
    id: 'apophis',
    name: '99942 Apophis',
    shortName: 'Apophis',
    type: 'near-earth asteroid',
    hazardous: true,
    color: 0x6b5648,
    radiusKm: 0.185,
    rotationHours: 30.6,
    axialTilt: 0,
    ellipsoid: [1, 0.7, 0.85],
    elements: sbdbToElements({ a: 0.922, e: 0.191, i: 3.34, om: 204, w: 127, ma: 175, n: 1.11, epochJD: 2461200.5 }),
    blurb:
      'On April 13, 2029 Apophis will pass ~31,600 km from Earth — closer than geostationary satellites and visible to the naked eye. NASA\u2019s OSIRIS-APEX will chase it down after the flyby.',
    facts: {
      'DIAMETER': '~370 m',
      'ORBITAL PERIOD': '324 days',
      'CLOSE APPROACH': 'Apr 13, 2029 — 31,600 km',
      'MISSION': 'OSIRIS-APEX (2029)',
      'IMPACT RISK': 'Ruled out for 100+ years',
    },
  },
  {
    id: 'eros',
    name: '433 Eros',
    shortName: 'Eros',
    type: 'near-earth asteroid',
    color: 0x9a8a74,
    radiusKm: 8.4,
    rotationHours: 5.27,
    axialTilt: 89,
    ellipsoid: [1, 0.36, 0.36],
    elements: sbdbToElements({ a: 1.46, e: 0.223, i: 10.8, om: 304, w: 179, ma: 62.5, n: 0.56, epochJD: 2461200.5 }),
    blurb:
      'A 34-km peanut-shaped world — the first asteroid ever orbited (2000) and landed on (2001) by a spacecraft, NASA\u2019s NEAR Shoemaker.',
    facts: {
      'DIMENSIONS': '34 × 11 × 11 km',
      'ORBITAL PERIOD': '643 days (1.76 yr)',
      'MISSION': 'NEAR Shoemaker',
      'LANDED': 'Feb 12, 2001',
      'DISCOVERED': '1898 — first known NEO',
    },
  },
  {
    id: 'ryugu',
    name: '162173 Ryugu',
    shortName: 'Ryugu',
    type: 'near-earth asteroid',
    color: 0x3e3a36,
    radiusKm: 0.448,
    rotationHours: 7.63,
    axialTilt: 171,
    ellipsoid: [1, 0.87, 1],
    elements: sbdbToElements({ a: 1.19, e: 0.191, i: 5.87, om: 251, w: 212, ma: 62.3, n: 0.758, epochJD: 2461200.5 }),
    blurb:
      'A spinning-top-shaped rubble pile. JAXA\u2019s Hayabusa2 fired a copper slug into it, collected surface and subsurface samples, and returned 5.4 g to Earth in 2020.',
    facts: {
      'DIAMETER': '~900 m',
      'ORBITAL PERIOD': '475 days (1.3 yr)',
      'MISSION': 'Hayabusa2 (JAXA)',
      'SAMPLE RETURNED': 'Dec 6, 2020 — 5.4 g',
      'SHAPE': 'Spinning top',
    },
  },
  {
    id: 'itokawa',
    name: '25143 Itokawa',
    shortName: 'Itokawa',
    type: 'near-earth asteroid',
    color: 0xa89a84,
    radiusKm: 0.165,
    rotationHours: 12.13,
    axialTilt: 178,
    ellipsoid: [1, 0.45, 0.55],
    elements: sbdbToElements({ a: 1.32, e: 0.28, i: 1.62, om: 69.1, w: 163, ma: 171, n: 0.647, epochJD: 2461200.5 }),
    blurb:
      'The sea-otter-shaped asteroid that yielded humanity\u2019s first asteroid sample (Hayabusa, 2010) — proof that small NEOs are loose rubble piles, not solid rock.',
    facts: {
      'DIMENSIONS': '535 × 294 × 209 m',
      'ORBITAL PERIOD': '556 days (1.5 yr)',
      'MISSION': 'Hayabusa (JAXA)',
      'SAMPLE RETURNED': 'Jun 13, 2010 — first ever',
    },
  },
  {
    id: 'psyche',
    name: '16 Psyche',
    shortName: 'Psyche',
    type: 'asteroid',
    color: 0x8d8d94,
    radiusKm: 113,
    rotationHours: 4.196,
    axialTilt: 95,
    ellipsoid: [1, 0.85, 0.75],
    elements: sbdbToElements({ a: 2.93, e: 0.135, i: 3.1, om: 150, w: 230, ma: 79.8, n: 0.197, epochJD: 2461200.5 }),
    blurb:
      'A metal-rich world that may be the exposed core of a shattered protoplanet. NASA\u2019s Psyche spacecraft (launched 2023) arrives in 2029 to find out.',
    facts: {
      'DIAMETER': '~226 km',
      'ORBITAL PERIOD': '1,830 days (5 yr)',
      'COMPOSITION': '30–60% metal by volume',
      'MISSION': 'Psyche — arrives Aug 2029',
    },
  },
  {
    id: 'didymos',
    name: '65803 Didymos',
    shortName: 'Didymos',
    type: 'near-earth asteroid',
    color: 0x7d7264,
    radiusKm: 0.39,
    rotationHours: 2.26,
    axialTilt: 169,
    elements: sbdbToElements({ a: 1.64, e: 0.383, i: 3.41, om: 73, w: 320, ma: 261, n: 0.468, epochJD: 2461200.5 }),
    blurb:
      'Home of planetary defense\u2019s first field test: in 2022 NASA\u2019s DART spacecraft slammed into its moonlet Dimorphos, shortening its orbit by 32 minutes — humanity\u2019s first deliberate change to a celestial orbit.',
    facts: {
      'DIAMETER': '780 m (+ 160 m Dimorphos)',
      'ORBITAL PERIOD': '769 days (2.1 yr)',
      'MISSION': 'DART impact — Sep 26, 2022',
      'RESULT': 'Moonlet period −32 min',
      'FOLLOW-UP': 'ESA Hera (2026)',
    },
    moons: [
      { id: 'dimorphos', name: 'Dimorphos', radiusKm: 0.08, aKm: 1.19, periodDays: 0.476, color: 0x8a8076, blurb: 'The DART impact target — the first body whose orbit humanity deliberately changed.' },
    ],
  },
];

export const BELTS = {
  main: { innerAU: 2.1, outerAU: 3.3, count: 9000, label: 'MAIN ASTEROID BELT' },
  kuiper: { innerAU: 38, outerAU: 50, count: 5000, label: 'KUIPER BELT' },
};
