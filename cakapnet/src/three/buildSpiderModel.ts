import * as THREE from 'three';

export interface SpiderLegRig {
  side: -1 | 1;
  phaseOffset: number;
  baseYaw: number;
  coxaPivot: THREE.Group;
  kneePivot: THREE.Group;
}

export interface SpiderRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  abdomenPivot: THREE.Group;
  leftPalp: THREE.Group;
  rightPalp: THREE.Group;
  lanternMat: THREE.MeshStandardMaterial;
  legs: SpiderLegRig[];
  gaitPhase: number;
  disposables: Array<{dispose: () => void}>;
}

export function buildSpiderModel(
  abdomenTexture: THREE.CanvasTexture,
  shadowTexture: THREE.CanvasTexture,
): SpiderRig {
  const disposables: Array<{dispose: () => void}> = [];
  const track = <T extends {dispose: () => void}>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();

  // Soft radial contact shadow flush above silk plane
  const shadowGeo = track(new THREE.PlaneGeometry(2.15, 2.15));
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    }),
  );
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  root.add(shadowDisc);

  // Materials with clear roughness separation (>= 0.25 between adjacent shells)
  const abdomenMat = track(
    new THREE.MeshPhysicalMaterial({
      map: abdomenTexture,
      roughness: 0.26,
      metalness: 0.3,
      clearcoat: 0.8,
      clearcoatRoughness: 0.18,
    }),
  );
  const thoraxMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a3044,
      roughness: 0.62,
      metalness: 0.14,
    }),
  );
  const legUpperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16293b,
      roughness: 0.34,
      metalness: 0.36,
    }),
  );
  const legLowerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x26445e,
      roughness: 0.68,
      metalness: 0.12,
    }),
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      roughness: 0.24,
      metalness: 0.86,
    }),
  );
  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x07131e,
      emissive: 0x0e4f73,
      emissiveIntensity: 0.55,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
    }),
  );
  const glintMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
    }),
  );
  const lanternMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.35,
      roughness: 0.18,
      metalness: 0.1,
    }),
  );

  // Spider faces +Z locally
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  root.add(bodyPivot);

  // 1. Cephalothorax (primary front body)
  const thoraxGeo = track(new THREE.SphereGeometry(0.36, 22, 16));
  const thorax = new THREE.Mesh(thoraxGeo, thoraxMat);
  thorax.scale.set(1.04, 0.78, 1.15);
  thorax.position.set(0, 0.02, 0.24);
  thorax.castShadow = true;
  bodyPivot.add(thorax);

  // Forehead brass explorer visor arch
  const visorGeo = track(new THREE.TorusGeometry(0.28, 0.032, 10, 24, Math.PI));
  const visor = new THREE.Mesh(visorGeo, brassMat);
  visor.position.set(0, 0.13, 0.42);
  visor.rotation.x = Math.PI * 0.34;
  bodyPivot.add(visor);

  // Glowing backpack dew-lantern crest
  const collarGeo = track(new THREE.CylinderGeometry(0.11, 0.14, 0.08, 16));
  const collar = new THREE.Mesh(collarGeo, brassMat);
  collar.position.set(0, 0.29, 0.18);
  bodyPivot.add(collar);

  const lanternGeo = track(new THREE.OctahedronGeometry(0.12, 1));
  const lantern = new THREE.Mesh(lanternGeo, lanternMat);
  lantern.position.set(0, 0.4, 0.18);
  bodyPivot.add(lantern);

  // Expressive friendly spider eyes (2 primary + 4 secondary)
  const bigEyeGeo = track(new THREE.SphereGeometry(0.105, 16, 14));
  const smallEyeGeo = track(new THREE.SphereGeometry(0.052, 12, 10));
  const glintGeo = track(new THREE.SphereGeometry(0.026, 8, 8));

  for (const side of [-1, 1] as const) {
    const bigEye = new THREE.Mesh(bigEyeGeo, eyeMat);
    bigEye.position.set(side * 0.125, 0.05, 0.56);
    bodyPivot.add(bigEye);

    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(side * 0.125 + 0.03, 0.085, 0.65);
    bodyPivot.add(glint);

    const midEye = new THREE.Mesh(smallEyeGeo, eyeMat);
    midEye.position.set(side * 0.255, 0.09, 0.48);
    bodyPivot.add(midEye);

    const sideEye = new THREE.Mesh(smallEyeGeo, eyeMat);
    sideEye.position.set(side * 0.31, 0.13, 0.35);
    sideEye.scale.setScalar(0.8);
    bodyPivot.add(sideEye);
  }

  // Articulated cute front pedipalps
  const palpGeo = track(new THREE.CapsuleGeometry(0.046, 0.14, 6, 10));
  const palpTipGeo = track(new THREE.SphereGeometry(0.056, 10, 10));
  const buildPalp = (side: -1 | 1) => {
    const group = new THREE.Group();
    group.position.set(side * 0.17, -0.09, 0.52);
    const stem = new THREE.Mesh(palpGeo, legLowerMat);
    stem.rotation.x = Math.PI * 0.36;
    stem.rotation.z = side * -0.25;
    stem.position.set(side * 0.03, -0.04, 0.1);
    group.add(stem);

    const tip = new THREE.Mesh(palpTipGeo, brassMat);
    tip.position.set(side * 0.06, -0.1, 0.21);
    group.add(tip);
    bodyPivot.add(group);
    return group;
  };
  const leftPalp = buildPalp(-1);
  const rightPalp = buildPalp(1);

  // Waist pedicel bridge
  const waistGeo = track(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 12));
  const waist = new THREE.Mesh(waistGeo, brassMat);
  waist.rotation.x = Math.PI / 2;
  waist.position.set(0, 0.02, -0.14);
  bodyPivot.add(waist);

  // 2. Sculpted LatheGeometry abdomen (teardrop orb-weaver shell)
  const lathePoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const y = (t - 0.5) * 1.14;
    const profile = Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.52;
    lathePoints.push(new THREE.Vector2(Math.max(0.004, profile), y));
  }
  const abdomenGeo = track(new THREE.LatheGeometry(lathePoints, 26));
  const abdomenPivot = new THREE.Group();
  abdomenPivot.position.set(0, 0.16, -0.68);
  bodyPivot.add(abdomenPivot);

  const abdomen = new THREE.Mesh(abdomenGeo, abdomenMat);
  abdomen.rotation.x = Math.PI / 2 - 0.16;
  abdomen.rotation.y = Math.PI;
  abdomen.scale.set(1.06, 1.0, 0.9);
  abdomen.castShadow = true;
  abdomenPivot.add(abdomen);

  // Brass saddle ring wrapping anterior abdomen
  const beltGeo = track(new THREE.TorusGeometry(0.37, 0.028, 10, 26));
  const belt = new THREE.Mesh(beltGeo, brassMat);
  belt.position.set(0, -0.05, 0.34);
  belt.rotation.x = 0.18;
  abdomenPivot.add(belt);

  // Twin brass spinneret cones at rear
  const spinGeo = track(new THREE.ConeGeometry(0.052, 0.16, 10));
  for (const side of [-1, 1] as const) {
    const spin = new THREE.Mesh(spinGeo, brassMat);
    spin.rotation.x = -Math.PI / 2 - 0.12;
    spin.position.set(side * 0.09, 0.04, -0.58);
    abdomenPivot.add(spin);
  }

  // 3. Eight articulated legs (coxa -> femur -> brass knee -> tibia/tarsus)
  const femurGeo = track(new THREE.CylinderGeometry(0.036, 0.048, 0.58, 8));
  const kneeGeo = track(new THREE.SphereGeometry(0.052, 10, 10));
  const tibiaGeo = track(new THREE.CylinderGeometry(0.018, 0.035, 0.86, 8));
  const footGeo = track(new THREE.SphereGeometry(0.028, 8, 8));

  const legSpecs = [
    {z: 0.41, yaw: 0.95, scale: 1.06, group: 0},
    {z: 0.29, yaw: 0.34, scale: 1.0, group: 1},
    {z: 0.16, yaw: -0.28, scale: 0.95, group: 0},
    {z: 0.03, yaw: -0.88, scale: 1.12, group: 1},
  ];

  const legs: SpiderLegRig[] = [];

  for (const side of [-1, 1] as const) {
    legSpecs.forEach((spec) => {
      const coxaPivot = new THREE.Group();
      coxaPivot.position.set(side * 0.3, -0.04, spec.z);
      const baseYaw = side === 1 ? spec.yaw : Math.PI - spec.yaw;
      coxaPivot.rotation.y = baseYaw;

      const femurLen = 0.58 * spec.scale;
      const femur = new THREE.Mesh(femurGeo, legUpperMat);
      femur.scale.set(1, spec.scale, 1);
      femur.rotation.z = -Math.PI * 0.29;
      femur.position.set(femurLen * 0.39, femurLen * 0.31, 0);
      femur.castShadow = true;
      coxaPivot.add(femur);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(femurLen * 0.78, femurLen * 0.62, 0);
      coxaPivot.add(kneePivot);

      const knee = new THREE.Mesh(kneeGeo, brassMat);
      kneePivot.add(knee);

      const tibiaLen = 0.86 * spec.scale;
      const tibia = new THREE.Mesh(tibiaGeo, legLowerMat);
      tibia.scale.set(1, spec.scale, 1);
      tibia.rotation.z = Math.PI * 0.19;
      tibia.position.set(tibiaLen * 0.28, -tibiaLen * 0.41, 0);
      tibia.castShadow = true;
      kneePivot.add(tibia);

      const foot = new THREE.Mesh(footGeo, brassMat);
      foot.position.set(tibiaLen * 0.56, -tibiaLen * 0.82, 0);
      kneePivot.add(foot);

      bodyPivot.add(coxaPivot);

      // Alternating tetrapod gait: opposite legs shift by PI
      const isGroupA = (spec.group === 0) === (side === 1);
      legs.push({
        side,
        phaseOffset: isGroupA ? 0 : Math.PI,
        baseYaw,
        coxaPivot,
        kneePivot,
      });
    });
  }

  return {
    root,
    bodyPivot,
    abdomenPivot,
    leftPalp,
    rightPalp,
    lanternMat,
    legs,
    gaitPhase: 0,
    disposables,
  };
}

export function updateSpiderGait(
  rig: SpiderRig,
  delta: number,
  elapsed: number,
  speedRatio: number,
  hopAmount: number,
): void {
  const clampedSpeed = THREE.MathUtils.clamp(speedRatio, 0, 1.4);
  rig.gaitPhase += delta * (1.8 + clampedSpeed * 12.5);

  const idleBob = Math.sin(elapsed * 2.5) * 0.022;
  const walkBob = Math.abs(Math.sin(rig.gaitPhase)) * 0.048 * Math.min(clampedSpeed, 1);
  const hopLift = Math.sin(hopAmount * Math.PI) * 0.48;

  rig.bodyPivot.position.y = 0.42 + idleBob + walkBob + hopLift;
  rig.bodyPivot.rotation.z = Math.sin(rig.gaitPhase) * 0.045 * Math.min(clampedSpeed, 1);
  rig.abdomenPivot.rotation.x = Math.sin(elapsed * 2.1 - 0.5) * 0.05 + hopLift * 0.18;

  // Curious palp animation
  rig.leftPalp.rotation.x = Math.sin(elapsed * 3.4) * 0.16;
  rig.rightPalp.rotation.x = Math.sin(elapsed * 3.4 + 1.1) * 0.16;

  // Gentle breathing sheen on backpack dew-lantern
  rig.lanternMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 2.8) * 0.25;

  for (let i = 0; i < rig.legs.length; i += 1) {
    const leg = rig.legs[i];
    const cycle = rig.gaitPhase + leg.phaseOffset;
    const stride = Math.sin(cycle) * 0.22 * Math.min(clampedSpeed, 1);
    const lift = Math.max(0, Math.cos(cycle)) * 0.26 * Math.min(clampedSpeed, 1);
    const idleFlex = Math.sin(elapsed * 2.0 + i * 0.55) * 0.025;

    leg.coxaPivot.rotation.y = leg.baseYaw + stride * leg.side;
    leg.coxaPivot.rotation.z = lift + idleFlex + hopLift * 0.24;
    leg.kneePivot.rotation.z = -lift * 0.58 - idleFlex * 0.8 - hopLift * 0.2;
  }
}
