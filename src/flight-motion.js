// Input and movement math shared by walk and free-flight. All speeds in m/s.
// Independent of Three.js so it can be tested without WebGL.
export const MOON_RADIUS_M = 1_737_400;
const AXES = ['forward', 'right', 'up'];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const pressed = (keys, ...codes) => codes.some(code => keys.has(code));

export function movementIntent(keys, stick, walking, out = {}) {
  out.forward = Number(pressed(keys, 'KeyW', 'ArrowUp')) - Number(pressed(keys, 'KeyS', 'ArrowDown')) - stick.y;
  out.right = Number(pressed(keys, 'KeyD', 'ArrowRight')) - Number(pressed(keys, 'KeyA', 'ArrowLeft')) + stick.x;
  out.up = walking ? 0 : Number(keys.has('Space')) - Number(keys.has('KeyC'));
  // Keyboard + touch and diagonal input must not exceed the selected speed.
  const norm = Math.hypot(out.forward, out.right, out.up);
  if (norm > 1) for (const axis of AXES) out[axis] /= norm;
  return out;
}

export function flightSpeedMps(altitudeM, scale = 1, boosted = false) {
  const base = clamp(0.28 * Math.max(0, altitudeM), 2, 0.5 * MOON_RADIUS_M);
  return Math.min(0.5 * MOON_RADIUS_M, base * clamp(scale, 0.25, 4)) * (boosted ? 4 : 1);
}

export function resetMotion(velocity) {
  for (const axis of AXES) velocity[axis] = 0;
}

// Exact integration of the exponentially damped target velocity, in the
// current control frame (not inertial or a spacecraft physics simulation).
// dt is bounded by the caller. Speed cap contracts as ground approaches.
export function integrateMotion(velocity, intent, speedMps, limitMps, dt, out = {}) {
  dt = clamp(dt, 0, 0.05);
  const norm = Math.hypot(velocity.forward, velocity.right, velocity.up);
  if (norm > limitMps && norm > 0) for (const axis of AXES) velocity[axis] *= limitMps / norm;
  const active = Math.hypot(intent.forward, intent.right, intent.up) > 1e-5;
  const tau = active ? 0.15 : 0.08;
  const decay = Math.exp(-dt / tau);
  const integral = tau * -Math.expm1(-dt / tau);
  for (const axis of AXES) {
    const target = intent[axis] * speedMps;
    const current = velocity[axis];
    out[axis] = target * dt + (current - target) * integral;
    velocity[axis] = target + (current - target) * decay;
    if (!active && Math.abs(velocity[axis]) < 0.001) velocity[axis] = 0;
  }
  return out;
}

// Raise longer site-to-site transfers instead of sweeping at eye level over
// intervening terrain. Angular distance/radius is in lunar radii, not metres.
export function transferRadius(fromRadius, toRadius, angleRad, progress) {
  const t = clamp(progress, 0, 1);
  const lift = Math.min(0.75, 0.50 * Math.max(0, angleRad - 0.001));
  return fromRadius + (toRadius - fromRadius) * t + lift * Math.sin(Math.PI * t) ** 2;
}

export function motionReadout(metres, suffix = '') {
  const v = Math.max(0, metres);
  return v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 1 : 2)} km${suffix}`
    : `${v.toFixed(v < 10 ? 1 : 0)} m${suffix}`;
}
