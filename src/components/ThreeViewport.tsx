import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AvatarColorId, LabEnvironment, VirtualActorConfig } from '../types/mpi';
import { BuiltWorld, SceneMode, buildSceneWorld } from '../three/worldBuilders';

export type CameraPreset = 'overview' | 'closeup' | 'top';

interface ThreeViewportProps {
  mode: SceneMode;
  avatarColor: AvatarColorId;
  completedIds: string[];
  solvedMap?: Record<string, boolean>;
  labEnvironment?: LabEnvironment;
  labActors?: VirtualActorConfig[];
  isLabRunning?: boolean;
  onHotspotSelect?: (hotspotId: string) => void;
  showControlsDock?: boolean;
  soundMuted: boolean;
  onToggleMute: () => void;
  focusTargetPos?: [number, number, number] | null;
}

interface ScreenLabel {
  id: string;
  label: string;
  x: number;
  y: number;
  completed: boolean;
  visible: boolean;
}

const _projVec = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [8.5, 6.8, 9.2], target: [0, 0.8, 0] },
  closeup: { pos: [4.6, 3.5, 5.2], target: [0, 0.9, 0] },
  top: { pos: [0.2, 12.2, 4.2], target: [0, 0.4, 0] },
};

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  mode,
  avatarColor,
  completedIds,
  solvedMap,
  labEnvironment,
  labActors,
  isLabRunning = true,
  onHotspotSelect,
  showControlsDock = true,
  soundMuted,
  onToggleMute,
  focusTargetPos,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPreset>('overview');
  const [contextLost, setContextLost] = useState(false);
  const [screenLabels, setScreenLabels] = useState<ScreenLabel[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const keysRef = useRef<Record<string, boolean>>({});
  const dpadRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const cameraGoalRef = useRef<{ active: boolean; pos: THREE.Vector3; target: THREE.Vector3 }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  const worldRef = useRef<BuiltWorld | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const onHotspotSelectRef = useRef(onHotspotSelect);
  onHotspotSelectRef.current = onHotspotSelect;
  const isLabRunningRef = useRef(isLabRunning);
  isLabRunningRef.current = isLabRunning;

  // Apply camera focus when focusTargetPos changes
  useEffect(() => {
    if (!focusTargetPos) return;
    cameraGoalRef.current.target.set(focusTargetPos[0], focusTargetPos[1], focusTargetPos[2]);
    cameraGoalRef.current.pos.set(focusTargetPos[0] + 3.4, focusTargetPos[1] + 2.8, focusTargetPos[2] + 3.8);
    cameraGoalRef.current.active = true;
  }, [focusTargetPos]);

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const cfg = CAMERA_PRESETS[preset];
    cameraGoalRef.current.pos.set(...cfg.pos);
    cameraGoalRef.current.target.set(...cfg.target);
    cameraGoalRef.current.active = true;
  };

  // Initialize WebGL renderer, scene, camera, studio lighting once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdceefb);
    scene.fog = new THREE.Fog(0xdceefb, 18, 44);
    sceneRef.current = scene;

    // Studio reflection environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-point warm/cool studio & daylight lighting rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x86efac, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(10, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 38;
    const d = 11;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    rimLight.position.set(-9, 7, -10);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100,
    );
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.minDistance = 3.5;
    controls.maxDistance = 20;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.addEventListener('start', () => {
      cameraGoalRef.current.active = false;
    });
    controlsRef.current = controls;

    // Raycaster strictly on layer 1 for hotspot picking
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveRaycast = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return; // Ignore orbit drag
      const currentWorld = worldRef.current;
      if (!currentWorld || currentWorld.hotspots.length === 0) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const targets = currentWorld.hotspots.map((h) => h.hitMesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const hsId = hits[0].object.userData.hotspotId as string | undefined;
        if (hsId && onHotspotSelectRef.current) {
          onHotspotSelectRef.current(hsId);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveRaycast < 60) return;
      lastMoveRaycast = now;
      const currentWorld = worldRef.current;
      if (!currentWorld || currentWorld.hotspots.length === 0) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        currentWorld.hotspots.map((h) => h.hitMesh),
        false,
      );
      if (hits.length > 0) {
        const hsId = hits[0].object.userData.hotspotId as string;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredId(hsId);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredId(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let labelFrameCounter = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Smooth camera preset transition
      if (cameraGoalRef.current.active) {
        _camGoal.copy(cameraGoalRef.current.pos);
        _targetGoal.copy(cameraGoalRef.current.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 5, delta);
        if (camera.position.distanceTo(_camGoal) < 0.08) {
          cameraGoalRef.current.active = false;
        }
      }

      // Player movement via keyboard or touch D-pad
      const world = worldRef.current;
      if (world?.player) {
        const k = keysRef.current;
        const dp = dpadRef.current;
        const moveX = (k['KeyD'] || k['ArrowRight'] ? 1 : 0) - (k['KeyA'] || k['ArrowLeft'] ? 1 : 0) + dp.x;
        const moveZ = (k['KeyS'] || k['ArrowDown'] ? 1 : 0) - (k['KeyW'] || k['ArrowUp'] ? 1 : 0) + dp.z;

        if (moveX !== 0 || moveZ !== 0) {
          const len = Math.hypot(moveX, moveZ) || 1;
          const nx = moveX / len;
          const nz = moveZ / len;
          const speed = 3.2;
          const p = world.player.group;
          p.position.x = THREE.MathUtils.clamp(p.position.x + nx * speed * delta, -4.4, 4.4);
          p.position.z = THREE.MathUtils.clamp(p.position.z + nz * speed * delta, -4.0, 4.2);
          p.rotation.y = Math.atan2(nx, nz);

          const swing = Math.sin(elapsed * 9) * 0.48;
          world.player.leftLeg.rotation.x = swing;
          world.player.rightLeg.rotation.x = -swing;
          world.player.leftArm.rotation.x = -swing * 0.7;
          world.player.rightArm.rotation.x = swing * 0.7;
        } else {
          world.player.leftLeg.rotation.x = THREE.MathUtils.damp(world.player.leftLeg.rotation.x, 0, 10, delta);
          world.player.rightLeg.rotation.x = THREE.MathUtils.damp(world.player.rightLeg.rotation.x, 0, 10, delta);
          world.player.leftArm.rotation.x = THREE.MathUtils.damp(world.player.leftArm.rotation.x, 0, 10, delta);
          world.player.rightArm.rotation.x = THREE.MathUtils.damp(world.player.rightArm.rotation.x, 0, 10, delta);
        }
      }

      world?.update(elapsed, delta, isLabRunningRef.current);
      controls.update();
      renderer.render(scene, camera);

      // Project hotspot 3D labels cleanly every few frames
      labelFrameCounter++;
      if (world && world.hotspots.length > 0 && labelFrameCounter % 3 === 0 && mountRef.current) {
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        const nextLabels: ScreenLabel[] = world.hotspots.map((hs) => {
          hs.group.getWorldPosition(_projVec);
          _projVec.y += 0.9;
          _projVec.project(camera);
          const visible = _projVec.z < 1 && _projVec.z > -1;
          return {
            id: hs.id,
            label: hs.label,
            x: ((_projVec.x + 1) / 2) * w,
            y: ((-_projVec.y + 1) / 2) * h,
            completed: hs.completed,
            visible,
          };
        });
        setScreenLabels(nextLabels);
      } else if (world && world.hotspots.length === 0 && labelFrameCounter % 15 === 0) {
        setScreenLabels((prev) => (prev.length > 0 ? [] : prev));
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild current 3D world when mode / lab parameters / completed items change
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    // Clean previous world
    if (worldRef.current) {
      scene.remove(worldRef.current.root);
      worldRef.current.disposables.geometries.forEach((g) => g.dispose());
      worldRef.current.disposables.materials.forEach((m) => m.dispose());
      worldRef.current.disposables.textures.forEach((t) => t.dispose());
      worldRef.current = null;
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const built = buildSceneWorld(mode, {
      avatarColor,
      maxAniso,
      completedIds,
      solvedMap,
      labEnvironment,
      labActors,
    });
    worldRef.current = built;
    scene.add(built.root);
    setScreenLabels([]);
  }, [mode, avatarColor, completedIds, solvedMap, labEnvironment, labActors]);

  const setDpad = (x: number, z: number) => {
    dpadRef.current = { x, z };
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-sky-100 select-none">
      {/* Dedicated empty Three.js WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* WebGL context lost fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/90 text-white p-6 text-center">
          <div className="max-w-sm space-y-2">
            <p className="font-display text-lg font-semibold">Tampilan 3D sedang dipulihkan</p>
            <p className="text-sm text-slate-300">
              Grafis perangkat sedang dimuat ulang. Mohon tunggu sebentar atau muat ulang halaman.
            </p>
          </div>
        </div>
      )}

      {/* Projected 3D Hotspot Labels (Interactive & Accessible) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {screenLabels.map(
          (lbl) =>
            lbl.visible && (
              <button
                key={lbl.id}
                type="button"
                onClick={() => onHotspotSelect?.(lbl.id)}
                style={{
                  transform: `translate3d(${lbl.x}px, ${lbl.y}px, 0) translate(-50%, -100%)`,
                }}
                className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm border transition-colors whitespace-nowrap ${
                  lbl.completed
                    ? 'bg-emerald-700 text-white border-emerald-500'
                    : hoveredId === lbl.id
                    ? 'bg-sky-600 text-white border-sky-400'
                    : 'bg-slate-900/90 text-white border-slate-700 hover:bg-sky-600'
                }`}
              >
                {lbl.completed ? `✓ ${lbl.label}` : lbl.label}
              </button>
            ),
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      {showControlsDock && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg bg-slate-900/90 px-3 py-1 text-xs font-medium text-slate-100 border border-b-0 border-slate-700 hover:bg-slate-800 transition-colors"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Tampilkan Kontrol 3D</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Sembunyikan Kontrol</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-xl bg-slate-900/92 px-3 py-2 text-white border border-slate-700/80 shadow-lg max-w-[96vw]">
              {/* Camera presets */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 text-xs text-slate-300">
                  <Eye className="w-3.5 h-3.5" />
                  Kamera
                </span>
                {(
                  [
                    { id: 'overview', label: 'Utama' },
                    { id: 'closeup', label: 'Dekat' },
                    { id: 'top', label: 'Atas' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      activePreset === p.id
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Touch / Mouse Avatar Movement Pad (shown when world has player avatar) */}
              {mode !== 'opening' && mode !== 'lab' && (
                <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg">
                  <span className="hidden md:inline-flex items-center gap-1 text-xs text-slate-300 mr-1">
                    <Compass className="w-3.5 h-3.5" />
                    Gerak (WASD)
                  </span>
                  <button
                    type="button"
                    aria-label="Gerak Kiri"
                    onPointerDown={() => setDpad(-1, 0)}
                    onPointerUp={() => setDpad(0, 0)}
                    onPointerLeave={() => setDpad(0, 0)}
                    className="w-8 h-8 flex items-center justify-center rounded bg-slate-700 hover:bg-sky-600 active:bg-sky-500"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Gerak Maju"
                    onPointerDown={() => setDpad(0, -1)}
                    onPointerUp={() => setDpad(0, 0)}
                    onPointerLeave={() => setDpad(0, 0)}
                    className="w-8 h-8 flex items-center justify-center rounded bg-slate-700 hover:bg-sky-600 active:bg-sky-500"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Gerak Mundur"
                    onPointerDown={() => setDpad(0, 1)}
                    onPointerUp={() => setDpad(0, 0)}
                    onPointerLeave={() => setDpad(0, 0)}
                    className="w-8 h-8 flex items-center justify-center rounded bg-slate-700 hover:bg-sky-600 active:bg-sky-500"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Gerak Kanan"
                    onPointerDown={() => setDpad(1, 0)}
                    onPointerUp={() => setDpad(0, 0)}
                    onPointerLeave={() => setDpad(0, 0)}
                    className="w-8 h-8 flex items-center justify-center rounded bg-slate-700 hover:bg-sky-600 active:bg-sky-500"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Sound toggle */}
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={soundMuted ? 'Aktifkan Suara' : 'Bisukan Suara'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap"
              >
                {soundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{soundMuted ? 'Suara Mati' : 'Suara Aktif'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
