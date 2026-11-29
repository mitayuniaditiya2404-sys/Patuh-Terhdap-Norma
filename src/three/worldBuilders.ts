import * as THREE from 'three';
import { AvatarColorId, LabEnvironment, VirtualActorConfig } from '../types/mpi';
import {
  createContactShadowTexture,
  createGrassTexture,
  createLabGridTexture,
  createRoadAsphaltTexture,
  createTileFloorTexture,
  createWoodPlankTexture,
} from './proceduralTextures';

export type SceneMode =
  | 'opening'
  | 'map'
  | 'materi-1'
  | 'materi-2'
  | 'materi-3'
  | 'mission-1'
  | 'mission-2'
  | 'mission-3'
  | 'mission-5'
  | 'lab';

export interface HotspotHandle {
  id: string;
  label: string;
  group: THREE.Group;
  beacon: THREE.Mesh;
  ring: THREE.Mesh;
  hitMesh: THREE.Mesh;
  completed: boolean;
}

export interface PlayerRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
}

export interface LabActorRig {
  config: VirtualActorConfig;
  rig: PlayerRig;
  angle: number;
  radius: number;
  speed: number;
  chaosOffset: number;
}

export interface BuiltWorld {
  root: THREE.Group;
  hotspots: HotspotHandle[];
  player: PlayerRig | null;
  labActors: LabActorRig[];
  labOrderRing: THREE.Mesh | null;
  labLitterGroup: THREE.Group | null;
  dynamicProps: Record<string, THREE.Object3D>;
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[]; textures: THREE.Texture[] };
  update: (elapsed: number, delta: number, isSimRunning?: boolean) => void;
}

const AVATAR_HEX: Record<AvatarColorId, number> = {
  biru: 0x1d4ed8, // Biru SMP
  zamrud: 0x059669,
  amber: 0xd97706,
  merah: 0xdc2626,
};

function makeMat(
  disposables: BuiltWorld['disposables'],
  params: THREE.MeshStandardMaterialParameters,
): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial(params);
  disposables.materials.push(m);
  return m;
}

function trackGeo<T extends THREE.BufferGeometry>(
  disposables: BuiltWorld['disposables'],
  geo: T,
): T {
  disposables.geometries.push(geo);
  return geo;
}

function addShadow(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

// Composite 9-part stylized Indonesian SMP student character (bottom-center at y=0)
export function buildStudentAvatar(
  disposables: BuiltWorld['disposables'],
  accentColor: AvatarColorId | number = 'biru',
  contactTex?: THREE.Texture,
  scale = 1,
): PlayerRig {
  const root = new THREE.Group();
  const pantHex = typeof accentColor === 'number' ? accentColor : AVATAR_HEX[accentColor];

  const skinMat = makeMat(disposables, { color: 0xf4c7a1, roughness: 0.72, metalness: 0.02 });
  const shirtMat = makeMat(disposables, { color: 0xf8fafc, roughness: 0.78, metalness: 0.02 });
  const pantMat = makeMat(disposables, { color: pantHex, roughness: 0.72, metalness: 0.05 });
  const hairMat = makeMat(disposables, { color: 0x1e293b, roughness: 0.85, metalness: 0.04 });
  const shoeMat = makeMat(disposables, { color: 0x0f172a, roughness: 0.45, metalness: 0.12 });
  const packMat = makeMat(disposables, { color: 0x0284c7, roughness: 0.55, metalness: 0.1 });

  if (contactTex) {
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    });
    disposables.materials.push(shadowMat);
    const shadowPlane = new THREE.Mesh(trackGeo(disposables, new THREE.PlaneGeometry(0.95, 0.95)), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.02;
    root.add(shadowPlane);
  }

  // Legs (pivot at hip y = 0.52)
  const makeLeg = (xOffset: number) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.52, 0);
    const legMesh = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.085, 0.075, 0.42, 12)), pantMat);
    legMesh.position.y = -0.21;
    const shoe = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.16, 0.1, 0.24)), shoeMat);
    shoe.position.set(0, -0.47, 0.04);
    hip.add(legMesh, shoe);
    return hip;
  };

  const leftLeg = makeLeg(-0.12);
  const rightLeg = makeLeg(0.12);

  // Torso + collar tie
  const torso = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.21, 0.24, 0.52, 14)), shirtMat);
  torso.position.y = 0.78;
  const collar = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.1, 0.22, 0.04)), pantMat);
  collar.position.set(0, 0.88, 0.21);

  // Backpack
  const backpack = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.32, 0.38, 0.16)), packMat);
  backpack.position.set(0, 0.82, -0.24);

  // Arms (pivot at shoulder y = 0.98)
  const makeArm = (xOffset: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 0.98, 0);
    const sleeve = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.068, 0.062, 0.22, 10)), shirtMat);
    sleeve.position.y = -0.1;
    const hand = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.068, 10, 10)), skinMat);
    hand.position.y = -0.28;
    const armBar = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.052, 0.048, 0.18, 10)), skinMat);
    armBar.position.y = -0.2;
    shoulder.add(sleeve, armBar, hand);
    return shoulder;
  };
  const leftArm = makeArm(-0.29);
  const rightArm = makeArm(0.29);

  // Head + hair + eyes
  const head = new THREE.Group();
  head.position.set(0, 1.24, 0);
  const cranium = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.23, 18, 16)), skinMat);
  const hairCap = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.245, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)), hairMat);
  hairCap.position.y = 0.02;
  hairCap.rotation.x = -0.16;

  const eyeGeo = trackGeo(disposables, new THREE.SphereGeometry(0.028, 8, 8));
  const eyeL = new THREE.Mesh(eyeGeo, hairMat);
  eyeL.position.set(-0.08, 0.01, 0.21);
  const eyeR = new THREE.Mesh(eyeGeo, hairMat);
  eyeR.position.set(0.08, 0.01, 0.21);
  head.add(cranium, hairCap, eyeL, eyeR);

  root.add(leftLeg, rightLeg, torso, collar, backpack, leftArm, rightArm, head);
  root.scale.setScalar(scale);
  addShadow(root, true, true);

  return { group: root, leftLeg, rightLeg, leftArm, rightArm, head };
}

// Composite 5-part stylized tree (bottom-center y=0)
function buildStylizedTree(
  disposables: BuiltWorld['disposables'],
  scale = 1,
  tintHex = 0x22c55e,
): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = makeMat(disposables, { color: 0x7c4a2d, roughness: 0.9, metalness: 0.0 });
  const leafMat = makeMat(disposables, { color: tintHex, roughness: 0.72, metalness: 0.02 });
  const leafDark = makeMat(disposables, { color: 0x16a34a, roughness: 0.75, metalness: 0.02 });

  const trunk = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.14, 0.22, 1.2, 8)), trunkMat);
  trunk.position.y = 0.6;
  const crown1 = new THREE.Mesh(trackGeo(disposables, new THREE.DodecahedronGeometry(0.82, 1)), leafMat);
  crown1.position.y = 1.65;
  const crown2 = new THREE.Mesh(trackGeo(disposables, new THREE.DodecahedronGeometry(0.62, 1)), leafDark);
  crown2.position.set(0.32, 1.4, 0.22);
  const crown3 = new THREE.Mesh(trackGeo(disposables, new THREE.DodecahedronGeometry(0.54, 1)), leafMat);
  crown3.position.set(-0.3, 1.45, -0.18);

  tree.add(trunk, crown1, crown2, crown3);
  tree.scale.setScalar(scale);
  addShadow(tree, true, true);
  return tree;
}

// Composite interactive 3D hotspot beacon (layer 1 raycastable)
function buildHotspot(
  disposables: BuiltWorld['disposables'],
  id: string,
  label: string,
  pos: [number, number, number],
  completed: boolean,
): HotspotHandle {
  const group = new THREE.Group();
  group.position.set(pos[0], pos[1], pos[2]);

  const activeColor = completed ? 0x059669 : 0x0284c7;
  const emissiveColor = completed ? 0x047857 : 0x0369a1;

  const beaconMat = makeMat(disposables, {
    color: activeColor,
    emissive: emissiveColor,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.35,
  });
  const ringMat = makeMat(disposables, {
    color: completed ? 0x34d399 : 0x38bdf8,
    emissive: emissiveColor,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.4,
    transparent: true,
    opacity: 0.85,
  });

  const beacon = new THREE.Mesh(trackGeo(disposables, new THREE.OctahedronGeometry(0.28, 0)), beaconMat);
  beacon.position.y = 0.35;
  beacon.layers.enable(1);

  const ring = new THREE.Mesh(trackGeo(disposables, new THREE.TorusGeometry(0.42, 0.045, 10, 28)), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -pos[1] + 0.06;
  ring.layers.enable(1);

  // Invisible wider hit proxy for easy mouse and touch selection
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  disposables.materials.push(hitMat);
  const hitMesh = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(0.75, 10, 10)), hitMat);
  hitMesh.position.y = 0.2;
  hitMesh.layers.set(1);
  hitMesh.userData.hotspotId = id;

  group.add(beacon, ring, hitMesh);
  return { id, label, group, beacon, ring, hitMesh, completed };
}

function addOutdoorMeadow(
  root: THREE.Group,
  disposables: BuiltWorld['disposables'],
  maxAniso: number,
  radiusClear = 7,
) {
  const grassTex = createGrassTexture(maxAniso);
  disposables.textures.push(grassTex);
  const meadowMat = makeMat(disposables, { map: grassTex, roughness: 0.92, metalness: 0.0 });
  const meadow = new THREE.Mesh(trackGeo(disposables, new THREE.CircleGeometry(36, 48)), meadowMat);
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.y = -0.02;
  meadow.receiveShadow = true;
  root.add(meadow);

  // Perimeter tree grove & stylized rocks (natural boundary, never boxed indoor walls)
  const rockMat = makeMat(disposables, { color: 0x94a3b8, roughness: 0.88, metalness: 0.05 });
  const rockGeo = trackGeo(disposables, new THREE.DodecahedronGeometry(0.45, 0));

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + (i % 3) * 0.12;
    const dist = radiusClear + 3.2 + (i % 4) * 1.9;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const tree = buildStylizedTree(
      disposables,
      0.85 + (i % 3) * 0.22,
      i % 2 === 0 ? 0x22c55e : 0x10b981,
    );
    tree.position.set(x, 0, z);
    tree.rotation.y = angle;
    root.add(tree);

    if (i % 2 === 0) {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set(x * 0.88, 0.2, z * 0.88);
      rock.scale.set(1.2, 0.7, 1);
      rock.castShadow = true;
      rock.receiveShadow = true;
      root.add(rock);
    }
  }
}

function buildHouseLandmark(disposables: BuiltWorld['disposables'], scale = 1): THREE.Group {
  const g = new THREE.Group();
  const wallMat = makeMat(disposables, { color: 0xfef3c7, roughness: 0.82, metalness: 0.02 });
  const roofMat = makeMat(disposables, { color: 0xea580c, roughness: 0.65, metalness: 0.08 });
  const doorMat = makeMat(disposables, { color: 0x78350f, roughness: 0.6, metalness: 0.08 });
  const glassMat = makeMat(disposables, { color: 0x7dd3fc, roughness: 0.18, metalness: 0.2 });

  const base = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(2.2, 1.3, 1.8)), wallMat);
  base.position.y = 0.65;
  const roof = new THREE.Mesh(trackGeo(disposables, new THREE.ConeGeometry(1.75, 0.95, 4)), roofMat);
  roof.position.y = 1.77;
  roof.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.45, 0.85, 0.08)), doorMat);
  door.position.set(0, 0.43, 0.91);
  const winL = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.42, 0.42, 0.08)), glassMat);
  winL.position.set(-0.65, 0.75, 0.91);
  const winR = winL.clone();
  winR.position.x = 0.65;

  g.add(base, roof, door, winL, winR);
  g.scale.setScalar(scale);
  addShadow(g, true, true);
  return g;
}

function buildSchoolLandmark(disposables: BuiltWorld['disposables'], scale = 1): THREE.Group {
  const g = new THREE.Group();
  const wallMat = makeMat(disposables, { color: 0xf1f5f9, roughness: 0.78, metalness: 0.03 });
  const roofMat = makeMat(disposables, { color: 0x0284c7, roughness: 0.5, metalness: 0.15 });
  const trimMat = makeMat(disposables, { color: 0x1e3a8a, roughness: 0.5, metalness: 0.1 });
  const winMat = makeMat(disposables, { color: 0xbae6fd, roughness: 0.15, metalness: 0.25 });

  const mainHall = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(3.1, 1.5, 1.6)), wallMat);
  mainHall.position.y = 0.75;
  const roof = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(3.3, 0.36, 1.8)), roofMat);
  roof.position.y = 1.68;
  const pediment = new THREE.Mesh(trackGeo(disposables, new THREE.ConeGeometry(1.2, 0.65, 4)), roofMat);
  pediment.rotation.y = Math.PI / 4;
  pediment.position.set(0, 2.15, 0);
  const door = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.6, 0.9, 0.08)), trimMat);
  door.position.set(0, 0.45, 0.82);

  for (const x of [-1.05, -0.58, 0.58, 1.05]) {
    const w = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.32, 0.45, 0.07)), winMat);
    w.position.set(x, 0.85, 0.82);
    g.add(w);
  }
  // Flagpole
  const poleMat = makeMat(disposables, { color: 0xcbd5e1, roughness: 0.25, metalness: 0.8 });
  const pole = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8)), poleMat);
  pole.position.set(1.75, 1.15, 0.6);
  const flagRed = new THREE.Mesh(
    trackGeo(disposables, new THREE.BoxGeometry(0.45, 0.15, 0.03)),
    makeMat(disposables, { color: 0xdc2626, roughness: 0.7 }),
  );
  flagRed.position.set(1.98, 2.15, 0.6);
  const flagWhite = new THREE.Mesh(
    trackGeo(disposables, new THREE.BoxGeometry(0.45, 0.15, 0.03)),
    makeMat(disposables, { color: 0xffffff, roughness: 0.7 }),
  );
  flagWhite.position.set(1.98, 2.0, 0.6);

  g.add(mainHall, roof, pediment, door, pole, flagRed, flagWhite);
  g.scale.setScalar(scale);
  addShadow(g, true, true);
  return g;
}

function buildLabDomeLandmark(disposables: BuiltWorld['disposables'], scale = 1): THREE.Group {
  const g = new THREE.Group();
  const baseMat = makeMat(disposables, { color: 0xe2e8f0, roughness: 0.45, metalness: 0.25 });
  const domeMat = makeMat(disposables, { color: 0x38bdf8, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.78 });
  const ringMat = makeMat(disposables, { color: 0x0284c7, roughness: 0.3, metalness: 0.65 });

  const plinth = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(1.4, 1.55, 0.35, 24)), baseMat);
  plinth.position.y = 0.175;
  const ring = new THREE.Mesh(trackGeo(disposables, new THREE.TorusGeometry(1.18, 0.08, 10, 28)), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.4;
  const dome = new THREE.Mesh(trackGeo(disposables, new THREE.SphereGeometry(1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)), domeMat);
  dome.position.y = 0.35;
  const core = new THREE.Mesh(
    trackGeo(disposables, new THREE.OctahedronGeometry(0.32, 0)),
    makeMat(disposables, { color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.4 }),
  );
  core.position.y = 0.85;

  g.add(plinth, ring, dome, core);
  g.scale.setScalar(scale);
  addShadow(g, true, true);
  return g;
}

export function buildSceneWorld(
  mode: SceneMode,
  options: {
    avatarColor: AvatarColorId;
    maxAniso: number;
    completedIds: string[];
    labEnvironment?: LabEnvironment;
    labActors?: VirtualActorConfig[];
    solvedMap?: Record<string, boolean>;
  },
): BuiltWorld {
  const root = new THREE.Group();
  const disposables: BuiltWorld['disposables'] = { geometries: [], materials: [], textures: [] };
  const hotspots: HotspotHandle[] = [];
  const dynamicProps: Record<string, THREE.Object3D> = {};
  const labActors: LabActorRig[] = [];
  let player: PlayerRig | null = null;
  let labOrderRing: THREE.Mesh | null = null;
  let labLitterGroup: THREE.Group | null = null;

  const contactTex = createContactShadowTexture();
  disposables.textures.push(contactTex);

  const solved = options.solvedMap ?? {};
  const isCompleted = (id: string) => options.completedIds.includes(id) || Boolean(solved[id]);

  // 1. OPENING OR ADVENTURE MAP DIORAMA
  if (mode === 'opening' || mode === 'map') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 8);
    const roadMat = makeMat(disposables, { color: 0xe2e8f0, roughness: 0.78, metalness: 0.04 });
    const pathRing = new THREE.Mesh(trackGeo(disposables, new THREE.RingGeometry(3.4, 4.3, 40)), roadMat);
    pathRing.rotation.x = -Math.PI / 2;
    pathRing.position.y = 0.01;
    pathRing.receiveShadow = true;
    root.add(pathRing);

    // Central compass monument
    const monument = buildLabDomeLandmark(disposables, 0.9);
    monument.position.set(0, 0, 0);
    root.add(monument);

    // 5 landmarks for Missions 1..5
    const house = buildHouseLandmark(disposables, 0.85);
    house.position.set(-4.2, 0, 2.2);
    house.rotation.y = 0.5;
    root.add(house);

    const school = buildSchoolLandmark(disposables, 0.78);
    school.position.set(-3.2, 0, -3.5);
    school.rotation.y = 0.7;
    root.add(school);

    // Community park + traffic corner
    const cityGroup = new THREE.Group();
    cityGroup.position.set(3.4, 0, -3.2);
    const roadTile = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(2.4, 0.08, 1.6)),
      makeMat(disposables, { color: 0x475569, roughness: 0.85 }),
    );
    roadTile.position.y = 0.04;
    const pole = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(0.05, 0.06, 1.6, 8)),
      makeMat(disposables, { color: 0x334155, roughness: 0.4, metalness: 0.6 }),
    );
    pole.position.set(0.9, 0.8, -0.5);
    const lightBox = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(0.24, 0.6, 0.24)),
      makeMat(disposables, { color: 0x0f172a, roughness: 0.4, metalness: 0.3 }),
    );
    lightBox.position.set(0.9, 1.5, -0.5);
    const bench = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(0.9, 0.28, 0.4)),
      makeMat(disposables, { color: 0xd97706, roughness: 0.65 }),
    );
    bench.position.set(-0.6, 0.18, 0.2);
    cityGroup.add(roadTile, pole, lightBox, bench);
    addShadow(cityGroup, true, true);
    root.add(cityGroup);

    const labMini = buildLabDomeLandmark(disposables, 0.72);
    labMini.position.set(4.3, 0, 2.0);
    root.add(labMini);

    // Evaluation podium (Misi 5)
    const podiumGroup = new THREE.Group();
    podiumGroup.position.set(0, 0, 4.5);
    const step1 = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(1.1, 1.25, 0.28, 8)),
      makeMat(disposables, { color: 0xf1f5f9, roughness: 0.6 }),
    );
    step1.position.y = 0.14;
    const trophy = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(0.32, 0.18, 0.75, 12)),
      makeMat(disposables, { color: 0xf59e0b, roughness: 0.25, metalness: 0.75 }),
    );
    trophy.position.y = 0.65;
    podiumGroup.add(step1, trophy);
    addShadow(podiumGroup, true, true);
    root.add(podiumGroup);

    if (mode === 'map') {
      const mapPoints: { id: string; label: string; pos: [number, number, number] }[] = [
        { id: 'mission-1', label: 'Misi 1: Rumah', pos: [-4.2, 2.2, 2.2] },
        { id: 'mission-2', label: 'Misi 2: Sekolah', pos: [-3.2, 2.4, -3.5] },
        { id: 'mission-3', label: 'Misi 3: Masyarakat', pos: [3.4, 2.1, -3.2] },
        { id: 'mission-4', label: 'Misi 4: Lab Maya', pos: [4.3, 2.1, 2.0] },
        { id: 'mission-5', label: 'Misi 5: Tantangan', pos: [0, 1.8, 4.5] },
      ];
      mapPoints.forEach((p) => {
        const hs = buildHotspot(disposables, p.id, p.label, p.pos, isCompleted(p.id));
        hotspots.push(hs);
        root.add(hs.group);
      });
    }

    player = buildStudentAvatar(disposables, options.avatarColor, contactTex, 0.95);
    player.group.position.set(0, 0, 2.3);
    root.add(player.group);
  }

  // 2. MATERI 3D INTERACTIVE DIORAMAS
  else if (mode === 'materi-1' || mode === 'materi-2' || mode === 'materi-3') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 6.5);
    const stageTex = createLabGridTexture(options.maxAniso);
    disposables.textures.push(stageTex);
    const stage = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(4.6, 4.9, 0.24, 36)),
      makeMat(disposables, { map: stageTex, roughness: 0.55, metalness: 0.08 }),
    );
    stage.position.y = 0.12;
    stage.receiveShadow = true;
    root.add(stage);

    if (mode === 'materi-1') {
      const specs = [
        { id: 'makhluk-tuhan', label: 'Makhluk Tuhan YME', pos: [-2.4, 1.7, 0] as [number, number, number], color: 0x0284c7 },
        { id: 'makhluk-individu', label: 'Makhluk Individu', pos: [0, 1.7, -1.8] as [number, number, number], color: 0x059669 },
        { id: 'makhluk-sosial', label: 'Makhluk Sosial', pos: [2.4, 1.7, 0] as [number, number, number], color: 0xd97706 },
      ];
      specs.forEach((sp) => {
        const plinth = new THREE.Mesh(
          trackGeo(disposables, new THREE.CylinderGeometry(0.68, 0.82, 0.65, 16)),
          makeMat(disposables, { color: 0xffffff, roughness: 0.45, metalness: 0.08 }),
        );
        plinth.position.set(sp.pos[0], 0.55, sp.pos[2]);
        const emblem = new THREE.Mesh(
          trackGeo(disposables, new THREE.DodecahedronGeometry(0.38, 0)),
          makeMat(disposables, { color: sp.color, roughness: 0.3, metalness: 0.35 }),
        );
        emblem.position.set(sp.pos[0], 1.15, sp.pos[2]);
        addShadow(plinth, true, true);
        addShadow(emblem, true, true);
        root.add(plinth, emblem);
        const hs = buildHotspot(disposables, sp.id, sp.label, [sp.pos[0], 2.0, sp.pos[2]], isCompleted(sp.id));
        hotspots.push(hs);
        root.add(hs.group);
      });
    } else if (mode === 'materi-2') {
      // Compass + Scale of Order
      const baseBeam = new THREE.Mesh(
        trackGeo(disposables, new THREE.BoxGeometry(3.4, 0.18, 0.32)),
        makeMat(disposables, { color: 0x0284c7, roughness: 0.35, metalness: 0.4 }),
      );
      baseBeam.position.set(0, 1.45, 0);
      const pillar = new THREE.Mesh(
        trackGeo(disposables, new THREE.CylinderGeometry(0.18, 0.26, 1.35, 12)),
        makeMat(disposables, { color: 0x334155, roughness: 0.4, metalness: 0.5 }),
      );
      pillar.position.set(0, 0.85, 0);
      addShadow(baseBeam);
      addShadow(pillar);
      root.add(baseBeam, pillar);

      const pts = [
        { id: 'arti-norma', label: 'Pengertian Norma', pos: [-2.1, 1.9, 0.5] as [number, number, number] },
        { id: 'fungsi-ketertiban', label: 'Fungsi Ketertiban', pos: [0, 2.2, -0.6] as [number, number, number] },
        { id: 'dampak-pelanggaran', label: 'Akibat Pelanggaran', pos: [2.1, 1.9, 0.5] as [number, number, number] },
      ];
      pts.forEach((p) => {
        const hs = buildHotspot(disposables, p.id, p.label, p.pos, isCompleted(p.id));
        hotspots.push(hs);
        root.add(hs.group);
      });
    } else {
      const pillars = [
        { id: 'norma-agama', label: 'Norma Agama', pos: [-2.7, 1.8, 0.3] as [number, number, number], col: 0x0284c7 },
        { id: 'norma-kesusilaan', label: 'Norma Kesusilaan', pos: [-0.9, 1.8, -0.9] as [number, number, number], col: 0x059669 },
        { id: 'norma-kesopanan', label: 'Norma Kesopanan', pos: [0.9, 1.8, -0.9] as [number, number, number], col: 0xd97706 },
        { id: 'norma-hukum', label: 'Norma Hukum', pos: [2.7, 1.8, 0.3] as [number, number, number], col: 0xdc2626 },
      ];
      pillars.forEach((p) => {
        const colMesh = new THREE.Mesh(
          trackGeo(disposables, new THREE.CylinderGeometry(0.42, 0.5, 1.15, 14)),
          makeMat(disposables, { color: p.col, roughness: 0.4, metalness: 0.2 }),
        );
        colMesh.position.set(p.pos[0], 0.8, p.pos[2]);
        addShadow(colMesh);
        root.add(colMesh);
        const hs = buildHotspot(disposables, p.id, p.label, p.pos, isCompleted(p.id));
        hotspots.push(hs);
        root.add(hs.group);
      });
    }

    player = buildStudentAvatar(disposables, options.avatarColor, contactTex, 0.9);
    player.group.position.set(0, 0.24, 2.3);
    root.add(player.group);
  }

  // 3. MISSION 1 — RUMAH & KELUARGA (Science)
  else if (mode === 'mission-1') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 7.5);
    const woodTex = createWoodPlankTexture(options.maxAniso);
    const tileTex = createTileFloorTexture('#F8FAFC', '#E2E8F0', options.maxAniso, 5);
    disposables.textures.push(woodTex, tileTex);

    // Home floor platform
    const houseFloor = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(9.2, 0.18, 7.2)),
      makeMat(disposables, { map: woodTex, roughness: 0.72, metalness: 0.04 }),
    );
    houseFloor.position.y = 0.09;
    houseFloor.receiveShadow = true;
    root.add(houseFloor);

    // Back cutaway walls (half-height modern dollhouse aesthetic so camera view stays open)
    const wallMat = makeMat(disposables, { color: 0xfef9c3, roughness: 0.85, metalness: 0.02 });
    const backWall = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(9.2, 2.2, 0.22)), wallMat);
    backWall.position.set(0, 1.28, -3.5);
    const leftWall = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.22, 2.2, 7.2)), wallMat);
    leftWall.position.set(-4.5, 1.28, 0);
    addShadow(backWall, true, true);
    addShadow(leftWall, true, true);
    root.add(backWall, leftWall);

    // Dining Table (m1-meja-makan)
    const tableMat = makeMat(disposables, { color: 0x92400e, roughness: 0.55, metalness: 0.08 });
    const tableTop = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(2.1, 0.12, 1.2)), tableMat);
    tableTop.position.set(-2.6, 0.9, -1.7);
    const tableLeg = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.14, 0.18, 0.72, 10)), tableMat);
    tableLeg.position.set(-2.6, 0.52, -1.7);
    const plateMat = makeMat(disposables, { color: 0xffffff, roughness: 0.25, metalness: 0.05 });
    for (const dx of [-0.55, 0.55]) {
      const plate = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.2, 0.16, 0.04, 14)), plateMat);
      plate.position.set(-2.6 + dx, 0.98, -1.7);
      root.add(plate);
    }
    addShadow(tableTop);
    addShadow(tableLeg);
    root.add(tableTop, tableLeg);

    // Living Room Sofa (m1-ruang-tamu)
    const sofaMat = makeMat(disposables, { color: 0x0284c7, roughness: 0.82, metalness: 0.02 });
    const sofaBase = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(2.2, 0.42, 0.95)), sofaMat);
    sofaBase.position.set(2.5, 0.39, -2.0);
    const sofaBack = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(2.2, 0.65, 0.22)), sofaMat);
    sofaBack.position.set(2.5, 0.75, -2.38);
    addShadow(sofaBase);
    addShadow(sofaBack);
    root.add(sofaBase, sofaBack);

    // Study Desk (m1-kamar-belajar)
    const desk = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(1.7, 0.76, 0.85)), tableMat);
    desk.position.set(-2.8, 0.56, 2.0);
    const book = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(0.38, 0.08, 0.28)),
      makeMat(disposables, { color: 0x059669, roughness: 0.6 }),
    );
    book.position.set(-2.8, 0.98, 2.0);
    addShadow(desk);
    root.add(desk, book);

    // Porch Trash Bins & Litter (m1-teras-sampah)
    const binGreen = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(0.24, 0.2, 0.65, 12)),
      makeMat(disposables, { color: 0x16a34a, roughness: 0.45 }),
    );
    binGreen.position.set(3.2, 0.5, 2.2);
    const binYellow = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(0.24, 0.2, 0.65, 12)),
      makeMat(disposables, { color: 0xeab308, roughness: 0.45 }),
    );
    binYellow.position.set(2.55, 0.5, 2.2);
    addShadow(binGreen);
    addShadow(binYellow);
    root.add(binGreen, binYellow);

    // Litter pieces hidden once m1-teras-sampah is solved
    const litterGroup = new THREE.Group();
    const litterMat = makeMat(disposables, { color: 0xf87171, roughness: 0.65 });
    for (let i = 0; i < 4; i++) {
      const piece = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.18, 0.08, 0.14)), litterMat);
      piece.position.set(2.2 + (i % 2) * 0.55, 0.22, 1.5 + Math.floor(i / 2) * 0.38);
      piece.rotation.y = i * 0.7;
      litterGroup.add(piece);
    }
    litterGroup.visible = !isCompleted('m1-teras-sampah');
    dynamicProps['litter'] = litterGroup;
    root.add(litterGroup);

    const hsSpecs = [
      { id: 'm1-meja-makan', label: 'Meja Makan', pos: [-2.6, 1.45, -1.7] as [number, number, number] },
      { id: 'm1-ruang-tamu', label: 'Ruang Tamu', pos: [2.5, 1.45, -1.8] as [number, number, number] },
      { id: 'm1-kamar-belajar', label: 'Meja Belajar', pos: [-2.8, 1.45, 2.0] as [number, number, number] },
      { id: 'm1-teras-sampah', label: 'Teras Rumah', pos: [2.8, 1.35, 2.2] as [number, number, number] },
    ];
    hsSpecs.forEach((s) => {
      const hs = buildHotspot(disposables, s.id, s.label, s.pos, isCompleted(s.id));
      hotspots.push(hs);
      root.add(hs.group);
    });

    player = buildStudentAvatar(disposables, options.avatarColor, contactTex, 0.92);
    player.group.position.set(0, 0.18, 0.5);
    root.add(player.group);
  }

  // 4. MISSION 2 — SEKOLAH SMP KRISTEN ALETHEIA (Technology Decision Making)
  else if (mode === 'mission-2') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 8.0);
    const tileTex = createTileFloorTexture('#F1F5F9', '#E2E8F0', options.maxAniso, 6);
    disposables.textures.push(tileTex);

    const courtyard = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(10.5, 0.16, 9.2)),
      makeMat(disposables, { map: tileTex, roughness: 0.7, metalness: 0.04 }),
    );
    courtyard.position.y = 0.08;
    courtyard.receiveShadow = true;
    root.add(courtyard);

    // School building facade at back
    const schoolFront = buildSchoolLandmark(disposables, 1.1);
    schoolFront.position.set(0, 0.16, -3.5);
    root.add(schoolFront);

    // School Gate (m2-gerbang)
    const gateMat = makeMat(disposables, { color: 0x1e3a8a, roughness: 0.4, metalness: 0.45 });
    const pillarL = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.4, 2.0, 0.4)), gateMat);
    pillarL.position.set(-1.3, 1.16, 3.8);
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.3;
    const arch = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(3.2, 0.32, 0.36)), gateMat);
    arch.position.set(0, 2.15, 3.8);
    addShadow(pillarL);
    addShadow(pillarR);
    addShadow(arch);
    root.add(pillarL, pillarR, arch);

    // Classroom desks area (m2-kelas)
    const deskMat = makeMat(disposables, { color: 0xd97706, roughness: 0.65 });
    for (const dz of [-1.2, -0.1]) {
      const d = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(1.3, 0.65, 0.65)), deskMat);
      d.position.set(-3.2, 0.48, dz);
      addShadow(d);
      root.add(d);
    }

    // Class litter prop (disappears when m2-kelas solved)
    const classMess = new THREE.Group();
    const paperMat = makeMat(disposables, { color: 0xfef08a, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.22, 0.05, 0.18)), paperMat);
      p.position.set(-3.4 + i * 0.25, 0.19, 0.5 - (i % 2) * 0.35);
      classMess.add(p);
    }
    classMess.visible = !isCompleted('m2-kelas');
    dynamicProps['m2-kelas-mess'] = classMess;
    root.add(classMess);

    // Canteen stall (m2-kantin)
    const stall = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(1.9, 1.35, 1.1)),
      makeMat(disposables, { color: 0x059669, roughness: 0.6 }),
    );
    stall.position.set(3.4, 0.84, -0.6);
    const awning = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(2.1, 0.18, 1.4)),
      makeMat(disposables, { color: 0xf59e0b, roughness: 0.55 }),
    );
    awning.position.set(3.4, 1.6, -0.5);
    addShadow(stall);
    addShadow(awning);
    root.add(stall, awning);

    const specs = [
      { id: 'm2-gerbang', label: 'Gerbang Sekolah', pos: [0, 1.65, 3.3] as [number, number, number] },
      { id: 'm2-kelas', label: 'Ruang Piket Kelas', pos: [-3.2, 1.5, -0.6] as [number, number, number] },
      { id: 'm2-kantin', label: 'Antrean Kantin', pos: [3.2, 1.95, -0.4] as [number, number, number] },
      { id: 'm2-selasar', label: 'Selasar Persahabatan', pos: [0, 1.5, -2.0] as [number, number, number] },
    ];
    specs.forEach((s) => {
      const hs = buildHotspot(disposables, s.id, s.label, s.pos, isCompleted(s.id));
      hotspots.push(hs);
      root.add(hs.group);
    });

    player = buildStudentAvatar(disposables, options.avatarColor, contactTex, 0.92);
    player.group.position.set(0, 0.16, 1.2);
    root.add(player.group);
  }

  // 5. MISSION 3 — MASYARAKAT (Engineering Problem Solving)
  else if (mode === 'mission-3') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 8.5);
    const roadTex = createRoadAsphaltTexture(options.maxAniso);
    disposables.textures.push(roadTex);

    // Main street + zebra cross
    const street = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(3.4, 0.08, 11.0)),
      makeMat(disposables, { map: roadTex, roughness: 0.85, metalness: 0.05 }),
    );
    street.position.set(-2.9, 0.04, 0);
    street.receiveShadow = true;
    root.add(street);

    // Zebra cross bars
    const zebraGroup = new THREE.Group();
    const stripeMat = makeMat(disposables, { color: 0xf8fafc, roughness: 0.65 });
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.35, 0.02, 1.2)), stripeMat);
      bar.position.set(-2.9 + i * 0.56, 0.09, 1.2);
      zebraGroup.add(bar);
    }
    root.add(zebraGroup);

    // Traffic light
    const tlPole = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(0.06, 0.07, 2.2, 8)),
      makeMat(disposables, { color: 0x334155, roughness: 0.35, metalness: 0.6 }),
    );
    tlPole.position.set(-1.1, 1.1, 1.8);
    const tlBox = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(0.3, 0.82, 0.28)),
      makeMat(disposables, { color: 0x0f172a, roughness: 0.4 }),
    );
    tlBox.position.set(-1.1, 2.0, 1.8);
    const tlLamp = new THREE.Mesh(
      trackGeo(disposables, new THREE.SphereGeometry(0.11, 10, 10)),
      makeMat(disposables, {
        color: isCompleted('m3-jalan') ? 0x10b981 : 0xef4444,
        emissive: isCompleted('m3-jalan') ? 0x059669 : 0xdc2626,
        emissiveIntensity: 0.9,
      }),
    );
    tlLamp.position.set(-1.1, 2.18, 1.94);
    addShadow(tlPole);
    root.add(tlPole, tlBox, tlLamp);

    // Scooter prop
    const scooter = new THREE.Group();
    const body = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(0.45, 0.42, 1.15)),
      makeMat(disposables, { color: 0x0284c7, roughness: 0.35, metalness: 0.4 }),
    );
    body.position.y = 0.42;
    const wheelMat = makeMat(disposables, { color: 0x1e293b, roughness: 0.7 });
    const w1 = new THREE.Mesh(trackGeo(disposables, new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12)), wheelMat);
    w1.rotation.z = Math.PI / 2;
    w1.position.set(0, 0.22, 0.4);
    const w2 = w1.clone();
    w2.position.z = -0.4;
    scooter.add(body, w1, w2);
    scooter.position.set(-2.4, 0, isCompleted('m3-jalan') ? 2.4 : 1.0);
    addShadow(scooter);
    root.add(scooter);

    // Community Park (m3-taman)
    const parkSlab = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(2.3, 2.4, 0.12, 24)),
      makeMat(disposables, { color: 0xd1fae5, roughness: 0.8 }),
    );
    parkSlab.position.set(3.0, 0.06, 1.2);
    parkSlab.receiveShadow = true;
    const bench = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(1.4, 0.36, 0.5)),
      makeMat(disposables, { color: 0xb45309, roughness: 0.65 }),
    );
    bench.position.set(3.0, 0.3, 0.4);
    const parkBin = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(0.22, 0.18, 0.58, 10)),
      makeMat(disposables, { color: 0x059669, roughness: 0.45 }),
    );
    parkBin.position.set(3.9, 0.41, 1.5);
    parkBin.visible = isCompleted('m3-taman');
    addShadow(bench);
    root.add(parkSlab, bench, parkBin);

    // Pos Ronda Pavilion (m3-ronda)
    const rondaBase = new THREE.Mesh(
      trackGeo(disposables, new THREE.BoxGeometry(2.4, 0.2, 2.0)),
      makeMat(disposables, { color: 0xe2e8f0, roughness: 0.75 }),
    );
    rondaBase.position.set(0.6, 0.1, -3.0);
    const rondaRoof = new THREE.Mesh(
      trackGeo(disposables, new THREE.ConeGeometry(1.9, 0.85, 4)),
      makeMat(disposables, { color: 0xd97706, roughness: 0.65 }),
    );
    rondaRoof.position.set(0.6, 1.9, -3.0);
    rondaRoof.rotation.y = Math.PI / 4;
    for (const dx of [-0.95, 0.95]) {
      for (const dz of [-0.75, 0.75]) {
        const post = new THREE.Mesh(
          trackGeo(disposables, new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8)),
          makeMat(disposables, { color: 0x78350f, roughness: 0.8 }),
        );
        post.position.set(0.6 + dx, 0.9, -3.0 + dz);
        addShadow(post);
        root.add(post);
      }
    }
    addShadow(rondaBase);
    addShadow(rondaRoof);
    root.add(rondaBase, rondaRoof);

    const specs = [
      { id: 'm3-jalan', label: 'Simpang Jalan Raya', pos: [-2.8, 1.6, 1.2] as [number, number, number] },
      { id: 'm3-taman', label: 'Taman Warga', pos: [3.0, 1.5, 1.2] as [number, number, number] },
      { id: 'm3-ronda', label: 'Pos Ronda RT', pos: [0.6, 1.6, -2.5] as [number, number, number] },
    ];
    specs.forEach((s) => {
      const hs = buildHotspot(disposables, s.id, s.label, s.pos, isCompleted(s.id));
      hotspots.push(hs);
      root.add(hs.group);
    });

    player = buildStudentAvatar(disposables, options.avatarColor, contactTex, 0.92);
    player.group.position.set(0.4, 0.08, 2.8);
    root.add(player.group);
  }

  // 6. MISSION 5 — TANTANGAN MASTER NORMA (Mathematics Data Arena)
  else if (mode === 'mission-5') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 7.0);
    const gridTex = createLabGridTexture(options.maxAniso);
    disposables.textures.push(gridTex);
    const floor = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(5.2, 5.4, 0.2, 36)),
      makeMat(disposables, { map: gridTex, roughness: 0.5 }),
    );
    floor.position.y = 0.1;
    floor.receiveShadow = true;
    root.add(floor);

    // 3D Bar chart sculpture representing 4 norms compliance metrics
    const heights = [2.2, 1.65, 1.15, 2.55];
    const colors = [0x0284c7, 0x059669, 0xd97706, 0x0ea5e9];
    heights.forEach((h, idx) => {
      const bar = new THREE.Mesh(
        trackGeo(disposables, new THREE.BoxGeometry(0.85, h, 0.85)),
        makeMat(disposables, { color: colors[idx], roughness: 0.35, metalness: 0.2 }),
      );
      bar.position.set(-2.1 + idx * 1.4, 0.2 + h / 2, -1.5);
      addShadow(bar);
      root.add(bar);
    });

    player = buildStudentAvatar(disposables, options.avatarColor, contactTex, 0.95);
    player.group.position.set(0, 0.2, 1.8);
    root.add(player.group);
  }

  // 7. VIRTUAL LAB & MISSION 4 — LABORATORIUM MAYA NORMA
  else if (mode === 'lab') {
    addOutdoorMeadow(root, disposables, options.maxAniso, 8.2);
    const labTex = createLabGridTexture(options.maxAniso);
    disposables.textures.push(labTex);

    const labDeck = new THREE.Mesh(
      trackGeo(disposables, new THREE.CylinderGeometry(5.8, 6.1, 0.22, 48)),
      makeMat(disposables, { map: labTex, roughness: 0.48, metalness: 0.1 }),
    );
    labDeck.position.y = 0.11;
    labDeck.receiveShadow = true;
    root.add(labDeck);

    const env = options.labEnvironment ?? 'sekolah';
    if (env === 'sekolah') {
      const miniSchool = buildSchoolLandmark(disposables, 0.68);
      miniSchool.position.set(0, 0.22, -0.4);
      root.add(miniSchool);
    } else {
      const miniHouse = buildHouseLandmark(disposables, 0.72);
      miniHouse.position.set(-0.9, 0.22, -0.4);
      const miniPark = buildStylizedTree(disposables, 0.9, 0x10b981);
      miniPark.position.set(1.1, 0.22, -0.3);
      root.add(miniHouse, miniPark);
    }

    const actorsList = options.labActors ?? [];
    const compliantCount = actorsList.filter((a) => a.compliant).length;
    const ratio = actorsList.length > 0 ? compliantCount / actorsList.length : 0.5;

    // Order Ring around simulation stage
    const ringColor = ratio >= 0.8 ? 0x059669 : ratio >= 0.5 ? 0xd97706 : 0xdc2626;
    labOrderRing = new THREE.Mesh(
      trackGeo(disposables, new THREE.TorusGeometry(4.4, 0.09, 12, 48)),
      makeMat(disposables, {
        color: ringColor,
        emissive: ringColor,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.5,
      }),
    );
    labOrderRing.rotation.x = Math.PI / 2;
    labOrderRing.position.y = 0.28;
    root.add(labOrderRing);

    // Litter items visible proportionally to non-compliance
    labLitterGroup = new THREE.Group();
    const trashMat = makeMat(disposables, { color: 0xef4444, roughness: 0.7 });
    const nonCompliantCount = actorsList.length - compliantCount;
    for (let i = 0; i < nonCompliantCount * 2; i++) {
      const ang = (i / Math.max(1, nonCompliantCount * 2)) * Math.PI * 2;
      const piece = new THREE.Mesh(trackGeo(disposables, new THREE.BoxGeometry(0.22, 0.1, 0.16)), trashMat);
      piece.position.set(Math.cos(ang) * 2.5, 0.27, Math.sin(ang) * 2.5);
      piece.rotation.y = ang;
      labLitterGroup.add(piece);
    }
    root.add(labLitterGroup);

    // 6 virtual actors orbiting/moving smoothly
    const actorColors: number[] = [0x1d4ed8, 0x059669, 0xd97706, 0x0284c7, 0x7c3aed, 0xe11d48];
    actorsList.forEach((cfg, idx) => {
      const rig = buildStudentAvatar(disposables, actorColors[idx % actorColors.length], contactTex, 0.8);
      const angle = (idx / Math.max(1, actorsList.length)) * Math.PI * 2;
      const radius = 3.2;
      rig.group.position.set(Math.cos(angle) * radius, 0.22, Math.sin(angle) * radius);
      root.add(rig.group);
      labActors.push({
        config: cfg,
        rig,
        angle,
        radius,
        speed: cfg.compliant ? 0.45 : 0.85,
        chaosOffset: idx * 1.3,
      });
    });
  }

  // Per-frame procedural animation update
  const update = (elapsed: number, delta: number, isSimRunning = true) => {
    // Animate hotspot beacons gently
    hotspots.forEach((hs, idx) => {
      hs.beacon.rotation.y += delta * 1.4;
      hs.beacon.position.y = 0.35 + Math.sin(elapsed * 2.2 + idx) * 0.08;
      const pulse = 1 + Math.sin(elapsed * 2.6 + idx) * 0.08;
      hs.ring.scale.set(pulse, pulse, 1);
    });

    // Opening diorama gentle turntable
    if (mode === 'opening') {
      root.rotation.y = elapsed * 0.12;
    }

    // Virtual Lab actor motion: compliant actors walk in calm synchronized ring; non-compliant actors jitter/veer erratically
    if (mode === 'lab' && isSimRunning) {
      labActors.forEach((actor) => {
        if (actor.config.compliant) {
          actor.angle += delta * actor.speed;
          const x = Math.cos(actor.angle) * actor.radius;
          const z = Math.sin(actor.angle) * actor.radius;
          actor.rig.group.position.set(x, 0.22, z);
          actor.rig.group.rotation.y = -actor.angle;
          const swing = Math.sin(elapsed * 5.0 + actor.chaosOffset) * 0.35;
          actor.rig.leftLeg.rotation.x = swing;
          actor.rig.rightLeg.rotation.x = -swing;
          actor.rig.leftArm.rotation.x = -swing * 0.7;
          actor.rig.rightArm.rotation.x = swing * 0.7;
        } else {
          actor.angle += delta * actor.speed * Math.sin(elapsed * 1.2 + actor.chaosOffset);
          const erraticR = actor.radius + Math.sin(elapsed * 3.1 + actor.chaosOffset) * 0.85;
          const x = Math.cos(actor.angle) * erraticR;
          const z = Math.sin(actor.angle) * erraticR;
          actor.rig.group.position.set(x, 0.22, z);
          actor.rig.group.rotation.y = elapsed * 2.4 + actor.chaosOffset;
          const swing = Math.sin(elapsed * 9.5 + actor.chaosOffset) * 0.55;
          actor.rig.leftLeg.rotation.x = swing;
          actor.rig.rightLeg.rotation.x = -swing;
          actor.rig.leftArm.rotation.x = -swing;
          actor.rig.rightArm.rotation.x = swing;
        }
      });
    }
  };

  return {
    root,
    hotspots,
    player,
    labActors,
    labOrderRing,
    labLitterGroup,
    dynamicProps,
    disposables,
    update,
  };
}
