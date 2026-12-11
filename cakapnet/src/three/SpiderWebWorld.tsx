import {CheckCircle2, Radio} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import type {BugSpawnSpec, DewOrbItem, WebNodeDefinition} from '../types/learning';
import {playBugZap, playDewCollect, playSilkPluck, playStepTick, playWebDash} from './audio';
import {buildCollectibles} from './buildCollectibles';
import {buildSpiderModel, updateSpiderGait} from './buildSpiderModel';
import {
  createBarkTexture,
  createContactShadowTexture,
  createMedallionTexture,
  createSkyDomeTexture,
  createSpiderAbdomenTexture,
} from './textures';
import {SPOKE_COUNT, WEB_RADIUS, clampToWeb, webHeightAt, webNormalAt} from './webMath';

export type CameraMode = 'follow' | 'overview';

interface SpiderWebWorldProps {
  nodes: WebNodeDefinition[];
  completedNodeIds: number[];
  focusedNodeId: number;
  dewOrbs: DewOrbItem[];
  collectedDewIds: string[];
  bugs: BugSpawnSpec[];
  caughtBugIds: string[];
  travelCommand: {nodeId: number; seq: number; openOnArrive: boolean} | null;
  dashSeq: number;
  cameraMode: CameraMode;
  showIntro: boolean;
  paused: boolean;
  soundEnabled: boolean;
  onFocusNode: (nodeId: number) => void;
  onOpenNode: (nodeId: number) => void;
  onCollectDew: (dew: DewOrbItem) => void;
  onCatchBug: (bug: BugSpawnSpec) => void;
}

const _up = new THREE.Vector3(0, 1, 0);
const _normal = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _basis = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface NodeVisual {
  id: number;
  group: THREE.Group;
  beacon: THREE.Object3D;
  ring: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshStandardMaterial;
  baseY: number;
  isMystery: boolean;
}

export function SpiderWebWorld({
  nodes,
  completedNodeIds,
  focusedNodeId,
  dewOrbs,
  collectedDewIds,
  bugs,
  caughtBugIds,
  travelCommand,
  dashSeq,
  cameraMode,
  showIntro,
  paused,
  soundEnabled,
  onFocusNode,
  onOpenNode,
  onCollectDew,
  onCatchBug,
}: SpiderWebWorldProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<number | null>(null);

  const stateRef = useRef({
    nodes,
    completedSet: new Set(completedNodeIds),
    focusedNodeId,
    dewOrbs,
    collectedDewSet: new Set(collectedDewIds),
    bugs,
    caughtBugSet: new Set(caughtBugIds),
    cameraMode,
    showIntro,
    paused,
    soundEnabled,
    onFocusNode,
    onOpenNode,
    onCollectDew,
    onCatchBug,
  });

  stateRef.current.nodes = nodes;
  stateRef.current.completedSet = new Set(completedNodeIds);
  stateRef.current.focusedNodeId = focusedNodeId;
  stateRef.current.dewOrbs = dewOrbs;
  stateRef.current.collectedDewSet = new Set(collectedDewIds);
  stateRef.current.bugs = bugs;
  stateRef.current.caughtBugSet = new Set(caughtBugIds);
  stateRef.current.cameraMode = cameraMode;
  stateRef.current.showIntro = showIntro;
  stateRef.current.paused = paused;
  stateRef.current.soundEnabled = soundEnabled;
  stateRef.current.onFocusNode = onFocusNode;
  stateRef.current.onOpenNode = onOpenNode;
  stateRef.current.onCollectDew = onCollectDew;
  stateRef.current.onCatchBug = onCatchBug;

  const travelRef = useRef<{
    targetNodeId: number;
    chaseBugId: string | null;
    openOnArrive: boolean;
    active: boolean;
  }>({targetNodeId: 0, chaseBugId: null, openOnArrive: false, active: false});

  const dashTriggerRef = useRef(0);
  const userOrbitingRef = useRef(false);
  const lastCamModeRef = useRef<CameraMode>(cameraMode);
  const lastIntroRef = useRef<boolean>(showIntro);

  useEffect(() => {
    if (!travelCommand) return;
    travelRef.current = {
      targetNodeId: travelCommand.nodeId,
      chaseBugId: null,
      openOnArrive: travelCommand.openOnArrive,
      active: true,
    };
    userOrbitingRef.current = false;
    playSilkPluck(stateRef.current.soundEnabled, 420 + travelCommand.nodeId * 42);
  }, [travelCommand]);

  useEffect(() => {
    if (dashSeq > 0) {
      dashTriggerRef.current = 1;
    }
  }, [dashSeq]);

  useEffect(() => {
    if (lastCamModeRef.current !== cameraMode || lastIntroRef.current !== showIntro) {
      userOrbitingRef.current = false;
      lastCamModeRef.current = cameraMode;
      lastIntroRef.current = showIntro;
    }
  }, [cameraMode, showIntro]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const disposables: Array<{dispose: () => void}> = [];
    const track = <T extends {dispose: () => void}>(res: T): T => {
      disposables.push(res);
      return res;
    };

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 180);

    renderer.setSize(width, height, false);
    renderer.domElement.className = 'block w-full h-full touch-none';
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => setWebglFailed(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x102232);
    scene.fog = new THREE.FogExp2(0x102232, 0.0175);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = track(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
    scene.environment = envTex;
    pmrem.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const skyTex = track(createSkyDomeTexture());
    const skyGeo = track(new THREE.SphereGeometry(68, 28, 20));
    const skyMat = track(new THREE.MeshBasicMaterial({map: skyTex, side: THREE.BackSide, fog: false}));
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    const hemi = new THREE.HemisphereLight(0x9fd8f8, 0x162b26, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe1b5, 1.9);
    keyLight.position.set(14, 21, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 16;
    keyLight.shadow.camera.bottom = -16;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 52;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5ec6f7, 0.95);
    rimLight.position.set(-15, 8, -14);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.15, 120);
    const firstPos = stateRef.current.nodes[0]?.position ?? [0, 9.2];
    camera.position.set(firstPos[0] - 1.9, 3.6, firstPos[1] + 6.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 4.8;
    controls.maxDistance = 30;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.target.set(0, -0.1, 1.8);
    controls.addEventListener('start', () => {
      userOrbitingRef.current = true;
    });

    // Arching organic cedar perimeter branches & instanced canopy foliage
    const barkTex = track(createBarkTexture(maxAniso));
    const barkMat = track(new THREE.MeshStandardMaterial({map: barkTex, roughness: 0.9, metalness: 0.02}));
    const branchTips: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.18;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const twist = (i % 2 === 0 ? 1 : -1) * 0.24;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cos * 26, -12, sin * 26),
        new THREE.Vector3(Math.cos(a + twist * 0.4) * 18.8, -2.5, Math.sin(a + twist * 0.4) * 18.8),
        new THREE.Vector3(cos * (WEB_RADIUS + 0.35), 1.15 + (i % 3) * 0.28, sin * (WEB_RADIUS + 0.35)),
        new THREE.Vector3(Math.cos(a - twist * 0.5) * 17.6, 5.8 + (i % 2) * 1.4, Math.sin(a - twist * 0.5) * 17.6),
      ]);
      const branch = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 22, 0.42, 8, false)), barkMat);
      branch.receiveShadow = true;
      scene.add(branch);
      branchTips.push(curve.getPoint(0.75), curve.getPoint(0.95));
    }

    const leafCount = 96;
    const leaves = new THREE.InstancedMesh(
      track(new THREE.DodecahedronGeometry(1.05, 0)),
      track(new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.86, metalness: 0.02})),
      leafCount,
    );
    const leafPalette = [0x1c3a3a, 0x214440, 0x183138, 0x2b5046];
    for (let i = 0; i < leafCount; i += 1) {
      const anchor = branchTips[i % branchTips.length];
      const seed = i * 1.61803;
      const s = 0.85 + ((i * 29) % 30) / 100;
      _dummy.position.set(
        anchor.x + Math.cos(seed * 7.1) * (1.8 + (i % 4) * 0.9),
        anchor.y + Math.sin(seed * 4.3) * 1.6 + 1.1,
        anchor.z + Math.sin(seed * 9.2) * (1.8 + (i % 4) * 0.9),
      );
      _dummy.rotation.set(seed, seed * 0.7, seed * 0.4);
      _dummy.scale.set(s * 1.35, s * 0.72, s * 1.15);
      _dummy.updateMatrix();
      leaves.setMatrixAt(i, _dummy.matrix);
      _tmpColor.setHex(leafPalette[i % leafPalette.length]);
      leaves.setColorAt(i, _tmpColor);
    }
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    leaves.computeBoundingSphere();
    scene.add(leaves);

    const abyss = new THREE.Mesh(
      track(new THREE.CircleGeometry(46, 36)),
      track(new THREE.MeshBasicMaterial({color: 0x091622, transparent: true, opacity: 0.9})),
    );
    abyss.rotation.x = -Math.PI / 2;
    abyss.position.y = -11.5;
    scene.add(abyss);

    // Orb web strands (16 radial spokes + 7 scalloped spiral rings)
    const radialMat = track(
      new THREE.MeshStandardMaterial({color: 0xcbe8f8, emissive: 0x2b6e94, emissiveIntensity: 0.42, roughness: 0.25, metalness: 0.25}),
    );
    const spiralMat = track(
      new THREE.MeshStandardMaterial({color: 0xaedbf2, emissive: 0x1e5372, emissiveIntensity: 0.34, roughness: 0.3, metalness: 0.2}),
    );

    for (let s = 0; s < SPOKE_COUNT; s += 1) {
      const a = (s / SPOKE_COUNT) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let step = 0; step <= 12; step += 1) {
        const r = (step / 12) * (WEB_RADIUS + 0.55);
        pts.push(new THREE.Vector3(Math.cos(a) * r, webHeightAt(Math.cos(a) * r, Math.sin(a) * r), Math.sin(a) * r));
      }
      scene.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.032, 5, false)), radialMat));
    }

    const ringRadii = [2.1, 3.85, 5.6, 7.35, 9.15, 10.95, 12.65];
    const beadPositions: THREE.Vector3[] = [];
    for (let rIdx = 0; rIdx < ringRadii.length; rIdx += 1) {
      const baseR = ringRadii[rIdx];
      const pts: THREE.Vector3[] = [];
      const segs = SPOKE_COUNT * 3;
      for (let i = 0; i < segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        const r = baseR - Math.sin(((i % 3) / 3) * Math.PI) * 0.22;
        const p = new THREE.Vector3(Math.cos(a) * r, webHeightAt(Math.cos(a) * r, Math.sin(a) * r), Math.sin(a) * r);
        pts.push(p);
        if (i % 3 === 1 && (rIdx + i) % 2 === 0) beadPositions.push(p.clone());
      }
      scene.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), segs * 2, 0.022, 5, true)), spiralMat));
    }

    const beadMesh = new THREE.InstancedMesh(
      track(new THREE.SphereGeometry(0.06, 8, 8)),
      track(new THREE.MeshPhysicalMaterial({color: 0xe6f6ff, emissive: 0x3b8ab5, emissiveIntensity: 0.35, roughness: 0.08, clearcoat: 1.0})),
      beadPositions.length,
    );
    beadPositions.forEach((p, idx) => {
      _dummy.position.set(p.x, p.y - 0.03, p.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(0.68 + ((idx * 19) % 45) / 100);
      _dummy.updateMatrix();
      beadMesh.setMatrixAt(idx, _dummy.matrix);
    });
    beadMesh.instanceMatrix.needsUpdate = true;
    beadMesh.computeBoundingSphere();
    scene.add(beadMesh);

    // Highlighted route threads linking node 0 -> 7
    const routeMaterials: THREE.MeshStandardMaterial[] = [];
    const nodeList = stateRef.current.nodes;
    for (let i = 0; i < nodeList.length - 1; i += 1) {
      const [ax, az] = nodeList[i].position;
      const [bx, bz] = nodeList[i + 1].position;
      const pts: THREE.Vector3[] = [];
      for (let tStep = 0; tStep <= 10; tStep += 1) {
        const t = tStep / 10;
        const mx = THREE.MathUtils.lerp(ax, bx, t);
        const mz = THREE.MathUtils.lerp(az, bz, t);
        pts.push(new THREE.Vector3(mx, webHeightAt(mx, mz) + 0.035, mz));
      }
      const routeMat = track(
        new THREE.MeshStandardMaterial({color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.4}),
      );
      routeMaterials.push(routeMat);
      scene.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.056, 6, false)), routeMat));
    }

    // 8 composite mission anchor islands
    const medallionTex = track(createMedallionTexture(maxAniso));
    const shadowTex = track(createContactShadowTexture());
    const medallionMat = track(new THREE.MeshStandardMaterial({map: medallionTex, roughness: 0.62, metalness: 0.18}));
    const discGeo = track(new THREE.CylinderGeometry(0.96, 1.06, 0.14, 6));
    const bezelGeo = track(new THREE.TorusGeometry(0.98, 0.065, 8, 6));
    const innerRingGeo = track(new THREE.TorusGeometry(0.62, 0.028, 8, 24));
    const hitGeo = track(new THREE.CylinderGeometry(1.38, 1.38, 1.9, 12));
    const hitMat = track(new THREE.MeshBasicMaterial({visible: false}));
    const crystalGeo = track(new THREE.OctahedronGeometry(0.32, 0));
    const shieldGeo = track(new THREE.DodecahedronGeometry(0.3, 0));
    const vortexRingA = track(new THREE.TorusGeometry(0.42, 0.042, 10, 26));
    const vortexRingB = track(new THREE.TorusGeometry(0.28, 0.032, 10, 22));
    const crownGeo = track(new THREE.ConeGeometry(0.34, 0.56, 6));

    const hitProxies: THREE.Mesh[] = [];
    const nodeVisuals: NodeVisual[] = [];

    nodeList.forEach((node) => {
      const [nx, nz] = node.position;
      const group = new THREE.Group();
      group.position.set(nx, webHeightAt(nx, nz), nz);

      const disc = new THREE.Mesh(discGeo, medallionMat);
      disc.position.y = 0.03;
      disc.receiveShadow = true;
      group.add(disc);

      const ringMat = track(
        new THREE.MeshStandardMaterial({color: node.accentHex, emissive: node.accentHex, emissiveIntensity: 0.45, roughness: 0.24, metalness: 0.78}),
      );
      const bezel = new THREE.Mesh(bezelGeo, ringMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.rotation.z = Math.PI / 6;
      bezel.position.y = 0.1;
      group.add(bezel);

      const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = 0.115;
      group.add(innerRing);

      const beaconMat = track(
        new THREE.MeshStandardMaterial({
          color: node.accentHex,
          emissive: node.accentHex,
          emissiveIntensity: node.kind === 'misteri' ? 1.15 : 0.72,
          roughness: 0.18,
          metalness: 0.45,
        }),
      );

      let beacon: THREE.Object3D;
      if (node.kind === 'misteri') {
        const vortex = new THREE.Group();
        const rA = new THREE.Mesh(vortexRingA, beaconMat);
        const rB = new THREE.Mesh(vortexRingB, beaconMat);
        rB.rotation.x = Math.PI / 2.4;
        const core = new THREE.Mesh(crystalGeo, beaconMat);
        core.scale.setScalar(0.62);
        vortex.add(rA, rB, core);
        vortex.position.y = 1.05;
        group.add(vortex);
        beacon = vortex;
      } else if (node.kind === 'evaluasi') {
        const crown = new THREE.Mesh(crownGeo, beaconMat);
        crown.position.y = 1.08;
        group.add(crown);
        beacon = crown;
      } else {
        const mesh = new THREE.Mesh(node.kind === 'materi' ? crystalGeo : shieldGeo, beaconMat);
        mesh.position.y = 0.98;
        group.add(mesh);
        beacon = mesh;
      }

      const proxy = new THREE.Mesh(hitGeo, hitMat);
      proxy.position.y = 0.85;
      proxy.userData.nodeId = node.id;
      proxy.layers.set(1);
      group.add(proxy);
      hitProxies.push(proxy);

      scene.add(group);
      nodeVisuals.push({
        id: node.id,
        group,
        beacon,
        ring: innerRing,
        beaconMat,
        ringMat,
        baseY: beacon.position.y,
        isMystery: node.kind === 'misteri',
      });
    });

    // Collectible Embun Ilmu dewdrop orbs + patrolling crimson Kutu Spam bugs
    const collectibles = buildCollectibles(scene, stateRef.current.dewOrbs, stateRef.current.bugs);
    const allInteractables = [...hitProxies, ...collectibles.bugProxies];
    let pulseProgress = 1;

    const spawnPulse = (x: number, z: number, hex: number) => {
      collectibles.pulseRing.position.set(x, webHeightAt(x, z) + 0.09, z);
      collectibles.pulseMat.color.setHex(hex);
      collectibles.pulseRing.visible = true;
      pulseProgress = 0;
    };

    // Ambient sunlit pollen / firefly motes
    const moteCount = 48;
    const motes = new THREE.InstancedMesh(
      track(new THREE.SphereGeometry(0.055, 6, 6)),
      track(new THREE.MeshBasicMaterial({color: 0xfde68a, transparent: true, opacity: 0.65})),
      moteCount,
    );
    motes.frustumCulled = false;
    const moteSeeds = Array.from({length: moteCount}, (_, i) => ({
      angle: (i / moteCount) * Math.PI * 2 * 3,
      radius: 2 + ((i * 23) % 130) / 10,
      baseY: -1.4 + ((i * 17) % 62) / 10,
      speed: 0.35 + (i % 5) * 0.14,
      phase: i * 0.9,
    }));
    scene.add(motes);

    // Hero composite articulated 3D spider
    const spiderRig = buildSpiderModel(track(createSpiderAbdomenTexture(maxAniso)), shadowTex);
    const spiderPos = {x: firstPos[0] + 0.05, z: firstPos[1] + 1.15};
    let spiderYaw = Math.atan2(-firstPos[0], -firstPos[1]);
    let hopTimer = 0;
    let dashTimer = 0;
    let stepAudioAccum = 0;
    let dewCombo = 0;
    let lastDewTime = 0;

    spiderRig.root.position.set(spiderPos.x, webHeightAt(spiderPos.x, spiderPos.z), spiderPos.z);
    scene.add(spiderRig.root);

    const lanternLight = new THREE.PointLight(0x7dd3fc, 2.3, 6.8, 1.8);
    scene.add(lanternLight);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const triggerDash = () => {
      if (dashTimer > 0.05) return;
      dashTimer = 0.34;
      hopTimer = 1;
      spawnPulse(spiderPos.x, spiderPos.z, 0x38bdf8);
      playWebDash(stateRef.current.soundEnabled);
    };

    // Raycasting restricted strictly to layer 1 proxies (nodes + patrolling bugs)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = {x: 0, y: 0};
    let lastHoverTime = 0;

    const pickTarget = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(allInteractables, false);
      for (const hit of hits) {
        if (typeof hit.object.userData.bugId === 'string') {
          const bugId = hit.object.userData.bugId as string;
          if (!stateRef.current.caughtBugSet.has(bugId)) {
            return {type: 'bug' as const, bugId};
          }
        }
        if (typeof hit.object.userData.nodeId === 'number') {
          return {type: 'node' as const, nodeId: hit.object.userData.nodeId as number};
        }
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = {x: e.clientX, y: e.clientY};
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (stateRef.current.showIntro || stateRef.current.paused) return;
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) return;
      const picked = pickTarget(e.clientX, e.clientY);
      if (!picked) return;

      if (picked.type === 'bug') {
        travelRef.current = {targetNodeId: stateRef.current.focusedNodeId, chaseBugId: picked.bugId, openOnArrive: false, active: true};
        triggerDash();
        return;
      }

      const targetNode = stateRef.current.nodes.find((n) => n.id === picked.nodeId);
      if (!targetNode) return;
      const dist = Math.hypot(spiderPos.x - targetNode.position[0], spiderPos.z - targetNode.position[1]);
      stateRef.current.onFocusNode(picked.nodeId);
      if (dist < 1.65) {
        hopTimer = 1;
        stateRef.current.onOpenNode(picked.nodeId);
      } else {
        travelRef.current = {targetNodeId: picked.nodeId, chaseBugId: null, openOnArrive: false, active: true};
        userOrbitingRef.current = false;
        playSilkPluck(stateRef.current.soundEnabled, 420 + picked.nodeId * 42);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 50) return;
      lastHoverTime = now;
      if (stateRef.current.showIntro || stateRef.current.paused) {
        renderer.domElement.style.cursor = 'default';
        setHoveredNodeId(null);
        return;
      }
      const picked = pickTarget(e.clientX, e.clientY);
      renderer.domElement.style.cursor = picked ? 'pointer' : 'grab';
      const nextNodeHover = picked?.type === 'node' ? picked.nodeId : null;
      setHoveredNodeId((prev) => (prev === nextNodeHover ? prev : nextNodeHover));
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (stateRef.current.showIntro || stateRef.current.paused) return;

      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
        keys.add(e.code);
        travelRef.current.active = false;
        travelRef.current.chaseBugId = null;
      } else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (el?.tagName === 'BUTTON' || el?.tagName === 'A') return;
        e.preventDefault();
        triggerDash();
      } else if (e.code === 'Enter' || e.code === 'KeyE') {
        if (el?.tagName === 'BUTTON' || el?.tagName === 'A') return;
        e.preventDefault();
        stateRef.current.onOpenNode(stateRef.current.focusedNodeId);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const scheduleNext = (cb: () => void) => {
      if (disposed) return;
      if (stateRef.current.paused) {
        frameId = window.setTimeout(cb, 180);
        return;
      }
      if (isSoftwareGl) afterDraw(cb);
      else frameId = window.requestAnimationFrame(cb);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (stateRef.current.paused) {
        scheduleNext(tick);
        return;
      }

      elapsed += delta;
      const cur = stateRef.current;

      if (dashTriggerRef.current > 0) {
        dashTriggerRef.current = 0;
        triggerDash();
      }

      // 1. Spider locomotion + Silk Dash boost
      let moveSpeed = 0;
      const baseSpeed = 6.6;
      const dashBoost = dashTimer > 0 ? 1.95 : 1.0;

      if (dashTimer > 0) {
        dashTimer = Math.max(0, dashTimer - delta);
      }

      if (!cur.showIntro) {
        const inputForward =
          (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
          (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
        const inputRight =
          (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
          (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);

        if (inputForward !== 0 || inputRight !== 0) {
          camera.getWorldDirection(_camForward);
          _camForward.y = 0;
          if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
          _camForward.normalize();
          _camRight.crossVectors(_camForward, _up).normalize();
          _moveDir.set(0, 0, 0).addScaledVector(_camForward, inputForward).addScaledVector(_camRight, inputRight).normalize();

          const spd = baseSpeed * dashBoost;
          spiderPos.x += _moveDir.x * spd * delta;
          spiderPos.z += _moveDir.z * spd * delta;
          clampToWeb(spiderPos);

          const desiredYaw = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = desiredYaw - spiderYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          spiderYaw += diff * (1 - Math.exp(-12 * delta));
          moveSpeed = spd;

          let nearestId: number | null = null;
          let nearestDist = 2.6;
          for (const node of cur.nodes) {
            const d = Math.hypot(spiderPos.x - node.position[0], spiderPos.z - node.position[1]);
            if (d < nearestDist) {
              nearestDist = d;
              nearestId = node.id;
            }
          }
          if (nearestId !== null && nearestId !== cur.focusedNodeId) {
            cur.onFocusNode(nearestId);
          }
        } else if (travelRef.current.active && travelRef.current.chaseBugId) {
          const bugVis = collectibles.bugVisuals.find((b) => b.spec.id === travelRef.current.chaseBugId);
          if (!bugVis || cur.caughtBugSet.has(bugVis.spec.id)) {
            travelRef.current.active = false;
            travelRef.current.chaseBugId = null;
          } else {
            const dx = bugVis.x - spiderPos.x;
            const dz = bugVis.z - spiderPos.z;
            const dist = Math.hypot(dx, dz);
            const spd = baseSpeed * 1.55;
            if (dist > 0.1) {
              spiderPos.x += (dx / dist) * Math.min(dist, spd * delta);
              spiderPos.z += (dz / dist) * Math.min(dist, spd * delta);
              const desiredYaw = Math.atan2(dx, dz);
              let diff = desiredYaw - spiderYaw;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              spiderYaw += diff * (1 - Math.exp(-15 * delta));
              moveSpeed = spd;
            }
          }
        } else if (travelRef.current.active) {
          const target = cur.nodes.find((n) => n.id === travelRef.current.targetNodeId);
          if (target) {
            const dx = target.position[0] - spiderPos.x;
            const dz = target.position[1] - spiderPos.z;
            const dist = Math.hypot(dx, dz);
            const stopRadius = 1.08;
            if (dist <= stopRadius) {
              const shouldOpen = travelRef.current.openOnArrive;
              const arrivedId = target.id;
              travelRef.current.active = false;
              hopTimer = 1;
              if (shouldOpen) cur.onOpenNode(arrivedId);
            } else {
              const spd = baseSpeed * 1.28 * dashBoost;
              const step = Math.min(dist - stopRadius * 0.9, spd * delta);
              spiderPos.x += (dx / dist) * step;
              spiderPos.z += (dz / dist) * step;
              const desiredYaw = Math.atan2(dx, dz);
              let diff = desiredYaw - spiderYaw;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              spiderYaw += diff * (1 - Math.exp(-14 * delta));
              moveSpeed = spd;
            }
          } else {
            travelRef.current.active = false;
          }
        } else if (dashTimer > 0) {
          // Dash forward along current heading when pressing Space standing still
          const spd = baseSpeed * 1.75;
          spiderPos.x += Math.sin(spiderYaw) * spd * delta;
          spiderPos.z += Math.cos(spiderYaw) * spd * delta;
          clampToWeb(spiderPos);
          moveSpeed = spd;
        }
      } else {
        const desiredYaw = Math.atan2(-spiderPos.x + 1.4, -spiderPos.z) + Math.sin(elapsed * 0.65) * 0.25;
        let diff = desiredYaw - spiderYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        spiderYaw += diff * (1 - Math.exp(-3 * delta));
      }

      if (hopTimer > 0) hopTimer = Math.max(0, hopTimer - delta * 2.5);
      if (moveSpeed > 0.5) {
        stepAudioAccum += delta * moveSpeed;
        if (stepAudioAccum > 1.3) {
          stepAudioAccum = 0;
          playStepTick(cur.soundEnabled);
        }
      }

      const sy = webHeightAt(spiderPos.x, spiderPos.z);
      spiderRig.root.position.set(spiderPos.x, sy, spiderPos.z);
      webNormalAt(spiderPos.x, spiderPos.z, _normal);
      _forward.set(Math.sin(spiderYaw), 0, Math.cos(spiderYaw));
      _right.crossVectors(_normal, _forward).normalize();
      _forward.crossVectors(_right, _normal).normalize();
      _basis.makeBasis(_right, _normal, _forward);
      _targetQuat.setFromRotationMatrix(_basis);
      spiderRig.root.quaternion.slerp(_targetQuat, 1 - Math.exp(-10 * delta));

      updateSpiderGait(spiderRig, delta, elapsed, moveSpeed / baseSpeed, hopTimer);
      lanternLight.position.set(spiderPos.x, sy + 1.15, spiderPos.z);
      lanternLight.intensity = dashTimer > 0 ? 4.4 : 2.3;

      // 2. Animate & detect collection of Embun Ilmu dewdrop orbs
      for (let i = 0; i < collectibles.dewVisuals.length; i += 1) {
        const dew = collectibles.dewVisuals[i];
        const taken = cur.collectedDewSet.has(dew.id);
        dew.group.visible = !taken;
        if (taken) continue;
        dew.group.position.y = dew.baseY + Math.sin(elapsed * 2.8 + i) * 0.14;
        dew.ring.rotation.z += delta * 2.2;
        dew.ring.rotation.y += delta * 1.1;

        if (!cur.showIntro && Math.hypot(spiderPos.x - dew.x, spiderPos.z - dew.z) < 1.55) {
          cur.collectedDewSet.add(dew.id);
          dew.group.visible = false;
          dewCombo = now - lastDewTime < 6500 ? dewCombo + 1 : 1;
          lastDewTime = now;
          hopTimer = 0.7;
          spawnPulse(dew.x, dew.z, 0xfde047);
          playDewCollect(cur.soundEnabled, dewCombo);
          const def = cur.dewOrbs.find((d) => d.id === dew.id);
          if (def) cur.onCollectDew(def);
        }
      }

      // 3. Animate patrolling crimson Kutu Spam bugs & capture on spider collision
      for (let i = 0; i < collectibles.bugVisuals.length; i += 1) {
        const bug = collectibles.bugVisuals[i];
        const caught = cur.caughtBugSet.has(bug.spec.id);
        bug.group.visible = !caught;
        if (caught) continue;

        bug.angle += bug.spec.speed * delta;
        bug.x = Math.cos(bug.angle) * bug.spec.orbitRadius;
        bug.z = Math.sin(bug.angle) * bug.spec.orbitRadius;
        const by = webHeightAt(bug.x, bug.z) + 0.42 + Math.sin(elapsed * 7 + i * 2) * 0.08;
        bug.group.position.set(bug.x, by, bug.z);
        const heading = bug.angle + (bug.spec.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
        bug.group.rotation.y = Math.atan2(Math.cos(heading), Math.sin(heading));

        const flap = Math.sin(elapsed * 28 + i) * 0.48;
        bug.leftWing.rotation.z = flap;
        bug.rightWing.rotation.z = -flap;

        const catchDist = dashTimer > 0 ? 2.15 : 1.55;
        if (!cur.showIntro && Math.hypot(spiderPos.x - bug.x, spiderPos.z - bug.z) < catchDist) {
          cur.caughtBugSet.add(bug.spec.id);
          bug.group.visible = false;
          travelRef.current.chaseBugId = null;
          hopTimer = 1;
          spawnPulse(bug.x, bug.z, 0xf87171);
          playBugZap(cur.soundEnabled);
          cur.onCatchBug(bug.spec);
        }
      }

      // Update expanding pulse ring
      if (pulseProgress < 1) {
        pulseProgress = Math.min(1, pulseProgress + delta * 2.6);
        const sc = 0.7 + pulseProgress * 3.1;
        collectibles.pulseRing.scale.setScalar(sc);
        collectibles.pulseMat.opacity = (1 - pulseProgress) * 0.78;
        if (pulseProgress >= 1) collectibles.pulseRing.visible = false;
      }

      // 4. Animate mission anchor islands & glowing path threads
      for (let i = 0; i < nodeVisuals.length; i += 1) {
        const vis = nodeVisuals[i];
        const done = cur.completedSet.has(vis.id);
        const focused = cur.focusedNodeId === vis.id;

        vis.beacon.position.y = vis.baseY + Math.sin(elapsed * 2.1 + i * 0.8) * 0.12;
        if (vis.isMystery) {
          vis.beacon.rotation.y += delta * 0.95;
          vis.beacon.rotation.x = Math.sin(elapsed * 1.15) * 0.3;
        } else {
          vis.beacon.rotation.y += delta * 0.65;
        }
        vis.ring.scale.setScalar(focused ? 1.14 + Math.sin(elapsed * 3.2) * 0.04 : 1.0);

        if (done) {
          vis.ringMat.color.setHex(0x10b981);
          vis.ringMat.emissive.setHex(0x059669);
          vis.ringMat.emissiveIntensity = focused ? 1.1 : 0.62;
          vis.beaconMat.color.setHex(0x34d399);
          vis.beaconMat.emissive.setHex(0x10b981);
        } else if (vis.isMystery) {
          vis.ringMat.color.setHex(0xf59e0b);
          vis.ringMat.emissive.setHex(0xd97706);
          vis.ringMat.emissiveIntensity = focused ? 1.35 : 0.85;
          vis.beaconMat.color.setHex(0xfbbf24);
          vis.beaconMat.emissive.setHex(0xf59e0b);
        } else {
          const def = cur.nodes[i];
          vis.ringMat.color.setHex(focused ? 0x7dd3fc : def.accentHex);
          vis.ringMat.emissive.setHex(def.accentHex);
          vis.ringMat.emissiveIntensity = focused ? 1.2 : 0.45;
          vis.beaconMat.color.setHex(def.accentHex);
          vis.beaconMat.emissive.setHex(def.accentHex);
        }
      }

      for (let i = 0; i < routeMaterials.length; i += 1) {
        const mat = routeMaterials[i];
        const prevDone = cur.completedSet.has(i);
        const nextDone = cur.completedSet.has(i + 1);
        if (prevDone && nextDone) {
          mat.color.setHex(0x34d399);
          mat.emissive.setHex(0x059669);
          mat.emissiveIntensity = 0.88;
        } else if (prevDone || i === cur.focusedNodeId) {
          mat.color.setHex(i === 4 ? 0xfbbf24 : 0x7dd3fc);
          mat.emissive.setHex(i === 4 ? 0xd97706 : 0x0284c7);
          mat.emissiveIntensity = 0.92;
        } else {
          mat.color.setHex(0x6496b5);
          mat.emissive.setHex(0x1b4663);
          mat.emissiveIntensity = 0.32;
        }
      }

      // 5. Drifting ambient sunlit motes
      for (let i = 0; i < moteCount; i += 1) {
        const m = moteSeeds[i];
        const a = m.angle + elapsed * 0.045 * m.speed;
        _dummy.position.set(
          Math.cos(a) * m.radius,
          m.baseY + Math.sin(elapsed * m.speed + m.phase) * 0.45,
          Math.sin(a) * m.radius,
        );
        _dummy.scale.setScalar(0.65 + 0.35 * Math.sin(elapsed * 1.9 + m.phase));
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      // 6. Camera choreography with slight dynamic FOV widen during dash
      const targetFov = dashTimer > 0 ? 48 : 44;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 10, delta);
        camera.updateProjectionMatrix();
      }

      if (cur.showIntro) {
        const swayX = Math.sin(elapsed * 0.28) * 1.1;
        _desiredCamPos.set(spiderPos.x - 1.9 + swayX, sy + 2.85, spiderPos.z + 5.6);
        _desiredTarget.set(spiderPos.x - 1.5, sy + 0.35, spiderPos.z - 2.4);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 2.8, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 2.8, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 2.8, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 2.8, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 2.8, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 2.8, delta);
      } else if (!userOrbitingRef.current) {
        if (cur.cameraMode === 'overview') {
          _desiredCamPos.set(0, 17.8, 17.2);
          _desiredTarget.set(0, -0.4, 0.3);
        } else {
          _desiredCamPos.set(spiderPos.x * 0.92, sy + 6.9, spiderPos.z + 8.8);
          _desiredTarget.set(spiderPos.x, sy + 0.2, spiderPos.z - 0.8);
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 4.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 4.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 4.2, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 5.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 5.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 5.2, delta);
      }
      controls.update();

      renderer.render(scene, camera);

      // 7. Project 3D anchor nodes to semantic DOM markers
      const viewW = container.clientWidth;
      const viewH = container.clientHeight;
      for (let i = 0; i < nodeVisuals.length; i += 1) {
        const vis = nodeVisuals[i];
        const el = markerRefs.current[vis.id];
        if (!el) continue;
        if (cur.showIntro) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _projVec.set(vis.group.position.x, vis.group.position.y + 1.65, vis.group.position.z);
        _projVec.project(camera);
        const visible =
          _projVec.z >= -1 &&
          _projVec.z <= 1 &&
          _projVec.x >= -0.96 &&
          _projVec.x <= 0.96 &&
          _projVec.y >= -0.82 &&
          _projVec.y <= 0.88;
        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        } else {
          const sx = ((_projVec.x + 1) / 2) * viewW;
          const sy2 = ((-_projVec.y + 1) / 2) * viewH;
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy2.toFixed(1)}px, 0) translate(-50%, -100%)`;
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        }
      }

      scheduleNext(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      spiderRig.disposables.forEach((d) => d.dispose());
      collectibles.disposables.forEach((d) => d.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="relative w-full h-full bg-web-deep flex items-center justify-center p-6">
        <svg viewBox="-15 -14 30 28" className="w-full h-full max-w-4xl" role="img" aria-label="Peta jaring interaktif">
          {[3, 6, 9, 12].map((r) => (
            <circle key={r} cx={0} cy={0} r={r} fill="none" stroke="#284866" strokeWidth={0.12} />
          ))}
          {nodes.map((node) => {
            const done = completedNodeIds.includes(node.id);
            return (
              <g
                key={node.id}
                transform={`translate(${node.position[0]}, ${node.position[1]})`}
                className="cursor-pointer"
                onClick={() => {
                  onFocusNode(node.id);
                  onOpenNode(node.id);
                }}
              >
                <circle r={1.05} fill={done ? '#047857' : node.kind === 'misteri' ? '#B45309' : '#0369A1'} stroke="#E0F2FE" strokeWidth={0.18} />
                <text y={0.32} textAnchor="middle" fill="#FFFFFF" fontSize="0.82" fontWeight="700">{node.code}</text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-web-deep">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {nodes.map((node) => {
          const done = completedNodeIds.includes(node.id);
          const focused = focusedNodeId === node.id || hoveredNodeId === node.id;
          const isMystery = node.kind === 'misteri';

          return (
            <button
              key={node.id}
              ref={(el) => {
                markerRefs.current[node.id] = el;
              }}
              type="button"
              onClick={() => {
                if (focusedNodeId === node.id) {
                  onOpenNode(node.id);
                } else {
                  onFocusNode(node.id);
                  travelRef.current = {targetNodeId: node.id, chaseBugId: null, openOnArrive: false, active: true};
                  userOrbitingRef.current = false;
                  playSilkPluck(stateRef.current.soundEnabled, 420 + node.id * 42);
                }
              }}
              className={`web-node-marker opacity-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                focused
                  ? isMystery
                    ? 'bg-[#2C1E08] border-[#F59E0B] text-[#FEF3C7]'
                    : 'bg-[#0C253A] border-[#38BDF8] text-white'
                  : done
                    ? 'bg-[#0B231E]/95 border-[#10B981]/70 text-[#D1FAE5]'
                    : isMystery
                      ? 'bg-[#241908]/95 border-[#D97706]/80 text-[#FDE68A]'
                      : 'bg-[#0D1E2E]/92 border-[#2A4966] text-[#E2E8F0] hover:border-[#38BDF8]'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3 w-3 text-[#34D399] shrink-0" aria-hidden="true" />
              ) : isMystery ? (
                <Radio className="h-3 w-3 text-[#FBBF24] shrink-0" aria-hidden="true" />
              ) : (
                <span className="font-mono tabular-nums text-[#7DD3FC]">{node.code}</span>
              )}
              <span>{node.realmName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
