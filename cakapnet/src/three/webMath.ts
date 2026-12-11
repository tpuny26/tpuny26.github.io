import * as THREE from 'three';

export const WEB_RADIUS = 13.6;
export const PLAYABLE_RADIUS = 11.4;
export const SPOKE_COUNT = 16;

export function webHeightAt(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const norm = Math.min(r / WEB_RADIUS, 1.25);
  const bowl = -0.82 + norm * norm * 1.48;
  const angle = Math.atan2(z, x);
  const spokeWave = Math.abs(Math.sin(angle * (SPOKE_COUNT / 2)));
  const sag = -0.075 * spokeWave * Math.min(norm, 1);
  return bowl + sag;
}

export function webNormalAt(x: number, z: number, out: THREE.Vector3): THREE.Vector3 {
  const eps = 0.22;
  const hL = webHeightAt(x - eps, z);
  const hR = webHeightAt(x + eps, z);
  const hD = webHeightAt(x, z - eps);
  const hU = webHeightAt(x, z + eps);
  return out.set(hL - hR, 2 * eps, hD - hU).normalize();
}

export function clampToWeb(pos: {x: number; z: number}): void {
  const r = Math.hypot(pos.x, pos.z);
  if (r > PLAYABLE_RADIUS) {
    const scale = PLAYABLE_RADIUS / r;
    pos.x *= scale;
    pos.z *= scale;
  }
}
