import * as THREE from 'three';
import type {BugSpawnSpec, DewOrbItem} from '../types/learning';
import {webHeightAt} from './webMath';

export interface DewVisual {
  id: string;
  tip: string;
  x: number;
  z: number;
  baseY: number;
  group: THREE.Group;
  ring: THREE.Mesh;
}

export interface BugVisual {
  spec: BugSpawnSpec;
  angle: number;
  x: number;
  z: number;
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  proxy: THREE.Mesh;
}

export interface CollectiblesBundle {
  dewVisuals: DewVisual[];
  bugVisuals: BugVisual[];
  bugProxies: THREE.Mesh[];
  pulseRing: THREE.Mesh;
  pulseMat: THREE.MeshBasicMaterial;
  disposables: Array<{dispose: () => void}>;
}

export function buildCollectibles(
  scene: THREE.Scene,
  dewOrbs: DewOrbItem[],
  bugs: BugSpawnSpec[],
): CollectiblesBundle {
  const disposables: Array<{dispose: () => void}> = [];
  const track = <T extends {dispose: () => void}>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // 1. Shimmering golden-cyan "Embun Ilmu" dewdrop orbs
  const orbGeo = track(new THREE.OctahedronGeometry(0.24, 1));
  const orbMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.15,
      roughness: 0.1,
      metalness: 0.15,
      clearcoat: 1.0,
    }),
  );
  const haloGeo = track(new THREE.TorusGeometry(0.36, 0.028, 8, 22));
  const haloMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xeab308,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.8,
    }),
  );

  const dewVisuals: DewVisual[] = dewOrbs.map((item) => {
    const [x, z] = item.position;
    const baseY = webHeightAt(x, z) + 0.56;
    const group = new THREE.Group();
    group.position.set(x, baseY, z);

    const orb = new THREE.Mesh(orbGeo, orbMat);
    const ring = new THREE.Mesh(haloGeo, haloMat);
    ring.rotation.x = Math.PI * 0.42;
    group.add(orb, ring);
    scene.add(group);

    return {id: item.id, tip: item.tip, x, z, baseY, group, ring};
  });

  // 2. Patrolling composite 3D "Kutu Hoaks / Bug Spam" beetle-drones
  const shellGeo = track(new THREE.SphereGeometry(0.34, 14, 12));
  const shellMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x991b1b,
      emissive: 0xdc2626,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.42,
      clearcoat: 0.85,
    }),
  );
  const stripeGeo = track(new THREE.TorusGeometry(0.29, 0.032, 8, 18));
  const stripeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.3,
      metalness: 0.65,
    }),
  );
  const headGeo = track(new THREE.SphereGeometry(0.18, 12, 10));
  const headMat = track(
    new THREE.MeshStandardMaterial({color: 0x1f2937, roughness: 0.62, metalness: 0.2}),
  );
  const wingGeo = track(new THREE.BoxGeometry(0.46, 0.025, 0.22));
  const wingMat = track(
    new THREE.MeshBasicMaterial({color: 0xfca5a5, transparent: true, opacity: 0.72}),
  );
  const antGeo = track(new THREE.CylinderGeometry(0.015, 0.022, 0.26, 6));
  const proxyGeo = track(new THREE.SphereGeometry(0.95, 10, 8));
  const proxyMat = track(new THREE.MeshBasicMaterial({visible: false}));

  const bugVisuals: BugVisual[] = [];
  const bugProxies: THREE.Mesh[] = [];

  bugs.forEach((spec) => {
    const x = Math.cos(spec.startAngle) * spec.orbitRadius;
    const z = Math.sin(spec.startAngle) * spec.orbitRadius;
    const group = new THREE.Group();
    group.position.set(x, webHeightAt(x, z) + 0.42, z);

    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.scale.set(0.92, 0.68, 1.2);
    group.add(shell);

    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.02;
    group.add(stripe);

    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(0, -0.02, 0.36);
    group.add(head);

    for (const side of [-1, 1] as const) {
      const ant = new THREE.Mesh(antGeo, stripeMat);
      ant.position.set(side * 0.1, 0.14, 0.48);
      ant.rotation.x = 0.65;
      ant.rotation.z = side * -0.45;
      group.add(ant);
    }

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.32, 0.18, -0.04);
    group.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.32, 0.18, -0.04);
    group.add(rightWing);

    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.userData.bugId = spec.id;
    proxy.layers.set(1);
    group.add(proxy);

    scene.add(group);
    bugVisuals.push({spec, angle: spec.startAngle, x, z, group, leftWing, rightWing, proxy});
    bugProxies.push(proxy);
  });

  // 3. Expanding silk shockwave pulse ring for dash / collect / bug capture
  const pulseGeo = track(new THREE.RingGeometry(0.45, 0.68, 32));
  const pulseMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.visible = false;
  scene.add(pulseRing);

  return {dewVisuals, bugVisuals, bugProxies, pulseRing, pulseMat, disposables};
}
