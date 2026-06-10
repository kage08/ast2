// Keplerian propagation per JPL "Approximate Positions of the Major Planets"
// (E.M. Standish). Heliocentric J2000 ecliptic coordinates, output in AU.

const DEG = Math.PI / 180;

export function julianDate(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

// Centuries past J2000.0
export function centuriesSinceJ2000(jd) {
  return (jd - 2451545.0) / 36525;
}

function solveKepler(M, e) {
  // M in radians, e dimensionless. Newton-Raphson.
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-8) break;
  }
  return E;
}

/**
 * Heliocentric position for a body at time T (centuries since J2000).
 * Returns { x, y, z } in AU, ecliptic frame (z = ecliptic north).
 */
export function heliocentricPosition(el, T) {
  const a = el.a + el.aDot * T;
  const e = el.e + el.eDot * T;
  const I = (el.I + el.IDot * T) * DEG;
  const L = (el.L + el.LDot * T) * DEG;
  const peri = (el.peri + el.periDot * T) * DEG;
  const node = (el.node + el.nodeDot * T) * DEG;

  const omega = peri - node; // argument of perihelion
  let M = L - peri; // mean anomaly
  M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (M > Math.PI) M -= 2 * Math.PI;

  const E = solveKepler(M, e);

  // Position in orbital plane
  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);

  // Rotate to ecliptic frame
  const cosO = Math.cos(node), sinO = Math.sin(node);
  const cosI = Math.cos(I), sinI = Math.sin(I);
  const cosW = Math.cos(omega), sinW = Math.sin(omega);

  const x = (cosW * cosO - sinW * sinO * cosI) * xp + (-sinW * cosO - cosW * sinO * cosI) * yp;
  const y = (cosW * sinO + sinW * cosO * cosI) * xp + (-sinW * sinO + cosW * cosO * cosI) * yp;
  const z = sinW * sinI * xp + cosW * sinI * yp;

  return { x, y, z };
}

/**
 * Sample a full orbit ellipse at epoch T as an array of {x,y,z} (AU).
 */
export function orbitPath(el, T, segments = 256) {
  const pts = [];
  const a = el.a + el.aDot * T;
  const e = el.e + el.eDot * T;
  const I = (el.I + el.IDot * T) * DEG;
  const peri = (el.peri + el.periDot * T) * DEG;
  const node = (el.node + el.nodeDot * T) * DEG;
  const omega = peri - node;

  const cosO = Math.cos(node), sinO = Math.sin(node);
  const cosI = Math.cos(I), sinI = Math.sin(I);
  const cosW = Math.cos(omega), sinW = Math.sin(omega);

  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * 2 * Math.PI;
    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    pts.push({
      x: (cosW * cosO - sinW * sinO * cosI) * xp + (-sinW * cosO - cosW * sinO * cosI) * yp,
      y: (cosW * sinO + sinW * cosO * cosI) * xp + (-sinW * sinO + cosW * cosO * cosI) * yp,
      z: sinW * sinI * xp + cosW * sinI * yp,
    });
  }
  return pts;
}
