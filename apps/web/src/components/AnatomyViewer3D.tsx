'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, useGLTF } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  ArrowLeft,
  Brain,
  HeartPulse,
  Wind,
  Activity,
  Utensils,
  Droplets,
  AlignVerticalSpaceAround,
  Dumbbell,
  Zap,
  Bone,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  User,
  UserRound,
} from 'lucide-react';
import { ANATOMY_BY_KEY, type AnatomySystem } from 'open-anatomy-3d';
import type { BodyRegionId } from '@/data/mockHealthData';

export type Sex = 'male' | 'female';
export type RealLayerId = 'skin' | 'muscles' | 'skeleton' | 'organs' | 'vessels' | 'nerves' | 'hotspots';

export interface AnatomyViewer3DProps {
  sex: Sex;
  onSexChange: (sex: Sex) => void;
  activeRegion: BodyRegionId;
  onSelectRegion: (region: BodyRegionId, structureLabel?: string) => void;
  layers: Record<RealLayerId, boolean>;
  onToggleLayer: (layer: RealLayerId) => void;
  onSwitchToStudio2D?: () => void;
}

interface HotspotConfig {
  id: BodyRegionId;
  label: string;
  malePos: [number, number, number];
  femalePos: [number, number, number];
  camOffset: [number, number, number];
  icon: React.ComponentType<{ className?: string }>;
}

const HOTSPOTS: HotspotConfig[] = [
  {
    id: 'brain',
    label: 'Brain & Neuro',
    malePos: [0.0, 1.63, 0.14],
    femalePos: [0.0, 1.53, 0.13],
    camOffset: [0.06, 0.05, 0.86],
    icon: Brain,
  },
  {
    id: 'lungs',
    label: 'Lungs',
    malePos: [-0.085, 1.34, 0.15],
    femalePos: [-0.075, 1.25, 0.14],
    camOffset: [-0.14, 0.04, 0.9],
    icon: Wind,
  },
  {
    id: 'heart',
    label: 'Heart',
    malePos: [0.04, 1.28, 0.17],
    femalePos: [0.035, 1.19, 0.16],
    camOffset: [0.14, 0.05, 0.9],
    icon: HeartPulse,
  },
  {
    id: 'spine',
    label: 'Spine & Nerves',
    malePos: [0.0, 1.19, 0.14],
    femalePos: [0.0, 1.11, 0.13],
    camOffset: [0.18, 0.04, 0.92],
    icon: AlignVerticalSpaceAround,
  },
  {
    id: 'liver',
    label: 'Liver',
    malePos: [-0.07, 1.11, 0.16],
    femalePos: [-0.06, 1.03, 0.15],
    camOffset: [-0.14, 0.03, 0.94],
    icon: Activity,
  },
  {
    id: 'stomach',
    label: 'Stomach & GI',
    malePos: [0.055, 1.05, 0.16],
    femalePos: [0.045, 0.97, 0.15],
    camOffset: [0.14, 0.03, 0.94],
    icon: Utensils,
  },
  {
    id: 'kidneys',
    label: 'Kidneys & Renal',
    malePos: [-0.065, 0.96, 0.13],
    femalePos: [-0.06, 0.89, 0.12],
    camOffset: [-0.16, 0.03, 0.94],
    icon: Droplets,
  },
  {
    id: 'arm',
    label: 'Arm Muscle',
    malePos: [-0.21, 1.22, 0.11],
    femalePos: [-0.19, 1.13, 0.1],
    camOffset: [-0.22, 0.04, 0.95],
    icon: Dumbbell,
  },
  {
    id: 'thigh',
    label: 'Thigh & Femur',
    malePos: [0.1, 0.68, 0.14],
    femalePos: [0.11, 0.64, 0.13],
    camOffset: [0.18, 0.04, 1.04],
    icon: Zap,
  },
  {
    id: 'knee',
    label: 'Knee Joint',
    malePos: [-0.08, 0.45, 0.12],
    femalePos: [-0.11, 0.45, 0.11],
    camOffset: [-0.16, 0.05, 0.95],
    icon: Bone,
  },
];

const LAYER_META: { id: RealLayerId; label: string; color: string }[] = [
  { id: 'muscles', label: 'Muscles', color: '#B5463D' },
  { id: 'organs', label: 'Organs', color: '#E4AAA6' },
  { id: 'vessels', label: 'Vessels', color: '#C0392B' },
  { id: 'skeleton', label: 'Skeleton', color: '#EFE6D2' },
  { id: 'nerves', label: 'Nerves', color: '#F2C14E' },
  { id: 'skin', label: 'Skin shell', color: '#E9B596' },
  { id: 'hotspots', label: 'Hotspots', color: '#9D7BFF' },
];

const FULL_VIEW_CAM: Record<Sex, { pos: [number, number, number]; target: [number, number, number] }> = {
  male: { pos: [0, 0.92, 3.26], target: [0, 0.87, 0] },
  female: { pos: [0, 0.87, 3.05], target: [0, 0.82, 0] },
};

const SYSTEM_NAMES: readonly Exclude<AnatomySystem, 'joints'>[] = [
  'skin',
  'muscles',
  'skeleton',
  'organs',
  'vessels',
  'nerves',
];

function detectSystem(obj: THREE.Object3D): Exclude<AnatomySystem, 'joints'> | null {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    const n = curr.name.toLowerCase();
    for (const sys of SYSTEM_NAMES) {
      if (n === sys || n.startsWith(`${sys}_`) || n.startsWith(`${sys}.`)) {
        return sys;
      }
    }
    const meta = ANATOMY_BY_KEY[curr.name];
    if (meta && meta.system !== 'joints') {
      return meta.system;
    }
    curr = curr.parent;
  }
  return null;
}

export function mapStructureToRegion(key: string, label: string): BodyRegionId {
  const s = `${key} ${label}`.toLowerCase();
  if (s.includes('lung') || s.includes('bronch') || s.includes('trachea') || s.includes('diaphragm') || s.includes('pleur')) {
    return 'lungs';
  }
  if (s.includes('liver') || s.includes('gallbladder') || s.includes('hepatic') || s.includes('bile')) {
    return 'liver';
  }
  if (s.includes('kidney') || s.includes('renal') || s.includes('ureter') || s.includes('bladder') || s.includes('adrenal')) {
    return 'kidneys';
  }
  if (s.includes('spine') || s.includes('spinal') || s.includes('vertebr') || s.includes('lumbar') || s.includes('thoracic') || s.includes('cervical') || s.includes('sacrum') || s.includes('back_muscle')) {
    return 'spine';
  }
  if (s.includes('brain') || s.includes('skull') || s.includes('head') || s.includes('eye') || s.includes('cranial') || s.includes('jaw') || s.includes('face')) {
    return 'brain';
  }
  if (s.includes('stomach') || s.includes('intestin') || s.includes('colon') || s.includes('spleen') || s.includes('pancrea') || s.includes('abdom') || s.includes('esophag') || s.includes('appendix')) {
    return 'stomach';
  }
  if (s.includes('knee') || s.includes('patella') || s.includes('tibia') || s.includes('fibula') || s.includes('shin') || s.includes('calf') || s.includes('ankle') || s.includes('foot')) {
    return 'knee';
  }
  if (s.includes('femur') || s.includes('quad') || s.includes('thigh') || s.includes('pelvis') || s.includes('hip') || s.includes('glute') || s.includes('hamstring')) {
    return 'thigh';
  }
  if (s.includes('bicep') || s.includes('tricep') || s.includes('arm') || s.includes('humer') || s.includes('deltoid') || s.includes('shoulder') || s.includes('forearm') || s.includes('hand') || s.includes('elbow') || s.includes('radius') || s.includes('ulna')) {
    return 'arm';
  }
  return 'heart';
}

interface FlyTarget {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

interface LoadedAnatomyProps {
  sex: Sex;
  layers: Record<RealLayerId, boolean>;
  selectedMeshName: string | null;
  onSelectMesh: (name: string, center: THREE.Vector3, label: string, region: BodyRegionId) => void;
}

function LoadedOpenAnatomyModel({ sex, layers, selectedMeshName, onSelectMesh }: LoadedAnatomyProps) {
  const url = sex === 'male' ? '/models/anatomy-male.glb' : '/models/anatomy-female.glb';
  const gltf = useGLTF(url, false, true);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);

    clone.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = false;
      obj.receiveShadow = false;

      const sys = detectSystem(obj);
      const meta = ANATOMY_BY_KEY[obj.name];
      obj.userData.system = sys;

      const isVein = obj.name.toLowerCase().includes('vein');
      const fallbackColor =
        sys === 'muscles'
          ? '#B5463D'
          : sys === 'skeleton'
          ? '#EFE6D2'
          : sys === 'vessels'
          ? isVein
            ? '#2F6FB0'
            : '#C9302C'
          : sys === 'nerves'
          ? '#F2C14E'
          : sys === 'skin'
          ? '#F1D6C4'
          : '#DC7F73';

      const hexColor = meta?.color ?? fallbackColor;

      if (sys === 'skin') {
        // Render skin last as an ultra-clean translucent glass silhouette when all 7 layers are active
        obj.renderOrder = 8;
        obj.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#F3DDD0'),
          roughness: 0.38,
          metalness: 0.02,
          transparent: true,
          opacity: 0.085,
          depthWrite: false,
        });
      } else {
        obj.renderOrder = sys === 'muscles' ? 4 : 2;
        obj.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(hexColor),
          roughness: sys === 'skeleton' ? 0.48 : sys === 'vessels' ? 0.34 : sys === 'organs' ? 0.42 : 0.56,
          metalness: 0.05,
        });
      }
    });

    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    const xRayMuscles = layers.organs || layers.skeleton || layers.nerves;
    const soloSkin = layers.skin && !layers.muscles && !layers.organs && !layers.skeleton && !layers.vessels && !layers.nerves;

    for (const child of clonedScene.children) {
      const n = child.name.toLowerCase();
      for (const sys of SYSTEM_NAMES) {
        if (n === sys || n.startsWith(`${sys}_`) || n.startsWith(`${sys}.`)) {
          child.visible = layers[sys];
        }
      }
    }

    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const sys = obj.userData.system as Exclude<AnatomySystem, 'joints'> | null;

      if (sys) {
        obj.visible = layers[sys];
      }

      const mat = obj.material;
      if (!(mat instanceof THREE.MeshStandardMaterial)) return;

      const isSelected = selectedMeshName !== null && obj.name === selectedMeshName;

      if (sys === 'skin') {
        mat.transparent = !soloSkin;
        mat.opacity = soloSkin ? 0.92 : 0.085;
        mat.depthWrite = soloSkin;
        // Let raycasts pass straight through translucent skin shell to underlying muscles/organs!
        obj.raycast = soloSkin ? THREE.Mesh.prototype.raycast : () => {};
      } else if (sys === 'muscles') {
        mat.transparent = xRayMuscles;
        mat.opacity = xRayMuscles ? 0.36 : 1;
        mat.depthWrite = !xRayMuscles;
      } else {
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      }

      if (isSelected) {
        mat.emissive.set('#9D7BFF');
        mat.emissiveIntensity = 0.6;
      } else if (sys === 'vessels') {
        mat.emissive.set(obj.name.toLowerCase().includes('vein') ? '#2563EB' : '#DC2626');
        mat.emissiveIntensity = 0.18;
      } else if (sys === 'nerves') {
        mat.emissive.set('#D97706');
        mat.emissiveIntensity = 0.22;
      } else {
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
      }

      mat.needsUpdate = true;
    });
  }, [clonedScene, layers, selectedMeshName]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return;
    e.stopPropagation();

    const obj = e.object;
    if (!(obj instanceof THREE.Mesh)) return;
    const sys = obj.userData.system as Exclude<AnatomySystem, 'joints'> | null;
    if (sys === 'skin') return;

    const meta = ANATOMY_BY_KEY[obj.name];
    const label = meta?.label ?? obj.name.replace(/_/g, ' ');
    const region = mapStructureToRegion(obj.name, label);

    const box = new THREE.Box3().setFromObject(obj);
    const center = new THREE.Vector3();
    box.getCenter(center);

    onSelectMesh(obj.name, center, label, region);
  };

  return <primitive object={clonedScene} onClick={handleClick} />;
}

interface HotspotOverlayProps {
  sex: Sex;
  activeRegion: BodyRegionId;
  onSelectHotspot: (pin: HotspotConfig) => void;
}

function HotspotPins({ sex, activeRegion, onSelectHotspot }: HotspotOverlayProps) {
  return (
    <group>
      {HOTSPOTS.map((pin) => {
        const Icon = pin.icon;
        const isActive = activeRegion === pin.id;
        const pos = sex === 'male' ? pin.malePos : pin.femalePos;
        return (
          <Html key={pin.id} position={pos} center zIndexRange={[30, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(pin);
              }}
              aria-label={`Inspect ${pin.label}`}
              title={`Zoom to ${pin.label}`}
              className={`group relative flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 ${
                isActive
                  ? 'scale-110 border-white bg-white text-[#141519] shadow-[0_0_0_5px_rgba(157,123,255,0.38),0_6px_14px_rgba(20,21,25,0.22)]'
                  : 'border-white/85 bg-[#141519]/45 text-white shadow-sm backdrop-blur-md hover:scale-110 hover:bg-white hover:text-[#141519]'
              }`}
            >
              {isActive && (
                <span className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#9D7BFF]" />
              )}
              <Icon className="h-3.5 w-3.5" />
              <span className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#141519]/92 px-2 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100">
                {pin.label}
              </span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}

interface CameraRigProps {
  flyTarget: React.MutableRefObject<FlyTarget | null>;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}

function CameraRig({ flyTarget, controlsRef }: CameraRigProps) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const target = flyTarget.current;
    const controls = controlsRef.current;
    if (!target || !controls) return;

    const speed = 1 - Math.exp(-7.5 * Math.min(delta, 0.05));
    camera.position.lerp(target.pos, speed);
    controls.target.lerp(target.target, speed);
    controls.update();

    if (
      camera.position.distanceTo(target.pos) < 0.012 &&
      controls.target.distanceTo(target.target) < 0.012
    ) {
      camera.position.copy(target.pos);
      controls.target.copy(target.target);
      controls.update();
      flyTarget.current = null;
    }
  });

  return null;
}

export function AnatomyViewer3D({
  sex,
  onSexChange,
  activeRegion,
  onSelectRegion,
  layers,
  onToggleLayer,
  onSwitchToStudio2D,
}: AnatomyViewer3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const flyTargetRef = useRef<FlyTarget | null>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const [organsOpen, setOrgansOpen] = useState(false);
  const [selectedPartLabel, setSelectedPartLabel] = useState<string>('Heart');
  const [selectedMeshName, setSelectedMeshName] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const prevRegionRef = useRef<BodyRegionId>(activeRegion);

  const activeLayerCount = Object.values(layers).filter(Boolean).length;
  const fullView = FULL_VIEW_CAM[sex];

  const flyTo = (pos: [number, number, number], target: [number, number, number]) => {
    flyTargetRef.current = {
      pos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      target: new THREE.Vector3(target[0], target[1], target[2]),
    };
  };

  useEffect(() => {
    const fv = FULL_VIEW_CAM[sex];
    flyTo(fv.pos, fv.target);
    setSelectedMeshName(null);
    setIsZoomed(false);
  }, [sex]);

  // Smoothly fly when activeRegion is changed externally (e.g. from the Organ Pill Selector!)
  useEffect(() => {
    if (prevRegionRef.current !== activeRegion) {
      prevRegionRef.current = activeRegion;
      const pin = HOTSPOTS.find((p) => p.id === activeRegion);
      if (pin) {
        setSelectedPartLabel(pin.label);
        setIsZoomed(true);
        const p = sex === 'male' ? pin.malePos : pin.femalePos;
        flyTo(
          [p[0] + pin.camOffset[0], p[1] + pin.camOffset[1], p[2] + pin.camOffset[2]],
          [p[0], p[1], p[2]]
        );
      }
    }
  }, [activeRegion, sex]);

  const handleSelectHotspot = (pin: HotspotConfig) => {
    prevRegionRef.current = pin.id;
    setSelectedMeshName(null);
    setSelectedPartLabel(pin.label);
    setIsZoomed(true);
    onSelectRegion(pin.id, pin.label);

    const p = sex === 'male' ? pin.malePos : pin.femalePos;
    flyTo(
      [p[0] + pin.camOffset[0], p[1] + pin.camOffset[1], p[2] + pin.camOffset[2]],
      [p[0], p[1], p[2]]
    );
  };

  const handleSelectMesh = (meshName: string, center: THREE.Vector3, label: string, region: BodyRegionId) => {
    prevRegionRef.current = region;
    setSelectedMeshName(meshName);
    setSelectedPartLabel(label);
    setIsZoomed(true);
    onSelectRegion(region, label);
    flyTo([center.x + 0.14, center.y + 0.05, center.z + 0.9], [center.x, center.y, center.z]);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    const controls = controlsRef.current;
    if (!controls) return;
    flyTargetRef.current = null;
    const cam = controls.object;
    const factor = direction === 'in' ? 0.8 : 1.25;
    const nextDist = Math.min(5.2, Math.max(0.45, cam.position.distanceTo(controls.target) * factor));
    const dir = cam.position.clone().sub(controls.target).normalize();
    flyTo(
      [
        controls.target.x + dir.x * nextDist,
        controls.target.y + dir.y * nextDist,
        controls.target.z + dir.z * nextDist,
      ],
      [controls.target.x, controls.target.y, controls.target.z]
    );
    setIsZoomed(nextDist < 2.2);
  };

  const handleReset = () => {
    setSelectedMeshName(null);
    setSelectedPartLabel('Full Body');
    setIsZoomed(false);
    flyTo(fullView.pos, fullView.target);
  };

  return (
    <div
      className="relative h-[430px] w-full overflow-hidden rounded-[24px] sm:h-[520px] sm:rounded-[28px] lg:h-[710px]"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        background:
          'radial-gradient(ellipse 68% 66% at 50% 46%, rgba(255,255,255,0.92) 0%, rgba(242,244,248,0.68) 46%, rgba(236,238,243,0) 82%)',
      }}
    >
      {/* Instant Visual Preview while WebGL GLB hydrates */}
      <img
        src={sex === 'male' ? '/anatomy-male.jpg' : '/anatomy-female.jpg'}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-25 mix-blend-multiply"
      />
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: fullView.pos, fov: 35, near: 0.05, far: 30 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        onPointerDown={() => {
          flyTargetRef.current = null;
        }}
        onWheel={() => {
          flyTargetRef.current = null;
          const controls = controlsRef.current;
          if (controls) {
            setIsZoomed(controls.object.position.distanceTo(controls.target) < 2.25);
          }
        }}
        onDoubleClick={handleReset}
      >
        <ambientLight intensity={0.48} />
        <hemisphereLight args={['#fffaf5', '#cbd5e1', 0.72]} />
        <directionalLight position={[3, 4.5, 4]} intensity={1.7} color="#fff7ed" />
        <directionalLight position={[-3.2, 2.5, 2]} intensity={0.82} color="#e0e7ff" />
        <directionalLight position={[0, 2.8, -3.5]} intensity={1.05} color="#fde68a" />

        <Suspense fallback={null}>
          <LoadedOpenAnatomyModel
            sex={sex}
            layers={layers}
            selectedMeshName={selectedMeshName}
            onSelectMesh={handleSelectMesh}
          />
        </Suspense>

        {layers.hotspots && (
          <HotspotPins
            sex={sex}
            activeRegion={activeRegion}
            onSelectHotspot={handleSelectHotspot}
          />
        )}

        <ContactShadows
          frames={1}
          resolution={256}
          position={[0, 0, 0]}
          opacity={0.28}
          scale={2.2}
          blur={2.4}
          far={1.8}
          color="#475569"
        />

        <OrbitControls
          ref={controlsRef}
          enableRotate
          enableZoom
          enablePan
          screenSpacePanning
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.85}
          zoomSpeed={0.9}
          panSpeed={0.85}
          minDistance={0.45}
          maxDistance={5.2}
          minPolarAngle={Math.PI * 0.08}
          maxPolarAngle={Math.PI * 0.92}
          target={fullView.target}
        />

        <CameraRig flyTarget={flyTargetRef} controlsRef={controlsRef} />
      </Canvas>

      {/* ONE-CLICK ZOOM OUT POPUP */}
      {isZoomed && (
        <button
          type="button"
          onClick={handleReset}
          className="absolute left-1/2 top-14 z-30 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#141519] px-3.5 py-2 text-[11px] font-semibold text-white shadow-float transition-transform hover:scale-105"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#C4B5FD]" />
          <span>Zoom out · Full body</span>
        </button>
      )}

      {/* Top-Left: Male / Female Floating Toggle Pill */}
      <div className="absolute left-2 top-3 z-20 flex flex-col gap-1.5 rounded-full bg-white/95 p-1.5 shadow-card backdrop-blur-md">
        <button
          type="button"
          onClick={() => onSexChange('male')}
          aria-label="Male anatomy"
          title="Male 3D Model"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 ${
            sex === 'male'
              ? 'bg-[#9D7BFF] text-white shadow-violetGlow'
              : 'bg-transparent text-[#9CA3AF] hover:bg-[#F3F4F8] hover:text-[#141519]'
          }`}
        >
          <User className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onSexChange('female')}
          aria-label="Female anatomy"
          title="Female 3D Model"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 ${
            sex === 'female'
              ? 'bg-[#9D7BFF] text-white shadow-violetGlow'
              : 'bg-transparent text-[#9CA3AF] hover:bg-[#F3F4F8] hover:text-[#141519]'
          }`}
        >
          <UserRound className="h-4 w-4" />
        </button>
      </div>

      {/* Top-Right: Layers Toggle + Studio Fallback */}
      <div className="absolute right-2 top-3 z-30 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5">
          {onSwitchToStudio2D && (
            <button
              type="button"
              onClick={onSwitchToStudio2D}
              className="rounded-full bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-[#6B7280] shadow-card backdrop-blur-md transition-colors hover:bg-white hover:text-[#141519]"
            >
              Studio
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setLayersOpen((prev) => !prev);
              setOrgansOpen(false);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-card backdrop-blur-md transition-colors duration-200 ${
              layersOpen ? 'bg-[#141519] text-white' : 'bg-white/95 text-[#141519] hover:bg-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Layers</span>
            <span
              className={`flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                layersOpen ? 'bg-[#9D7BFF] text-white' : 'bg-[#F3F4F8] text-[#141519]'
              }`}
            >
              {activeLayerCount}
            </span>
          </button>
        </div>

        {/* Mobile Organ Icon Button right under Layers */}
        <button
          type="button"
          onClick={() => {
            setOrgansOpen((prev) => !prev);
            setLayersOpen(false);
          }}
          aria-label="Select organ chip"
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-card backdrop-blur-md transition-colors duration-200 lg:hidden ${
            organsOpen ? 'bg-[#9D7BFF] text-white' : 'bg-white/95 text-[#141519] hover:bg-white'
          }`}
        >
          <HeartPulse className="h-3.5 w-3.5" />
          <span>Organs</span>
          <span
            className={`flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
              organsOpen ? 'bg-white text-[#9D7BFF]' : 'bg-[#F3F4F8] text-[#141519]'
            }`}
          >
            {HOTSPOTS.length}
          </span>
        </button>

        {/* Mobile Organ Chip Picker Popover */}
        {organsOpen && (
          <div className="w-60 rounded-[22px] border border-white/80 bg-white/95 p-3 shadow-float backdrop-blur-xl lg:hidden">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                Select Organ ({HOTSPOTS.length})
              </span>
              <button
                type="button"
                onClick={() => setOrgansOpen(false)}
                className="text-[10px] font-semibold text-[#9D7BFF] hover:underline"
              >
                Done
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {HOTSPOTS.map((pin) => {
                const Icon = pin.icon;
                const isSelected = activeRegion === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => {
                      handleSelectHotspot(pin);
                      setOrgansOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[11.5px] font-medium transition-all ${
                      isSelected
                        ? 'bg-[#141519] text-white shadow-sm'
                        : 'bg-[#F3F4F8] text-[#141519] hover:bg-[#E5E7EB]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-[#C4B5FD]' : 'text-[#9D7BFF]'}`} />
                    <span className="truncate">{pin.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {layersOpen && (
          <div className="w-52 rounded-[22px] border border-white/80 bg-white/95 p-3 shadow-float backdrop-blur-xl">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                3D Body Layers (7/7)
              </span>
              <button
                type="button"
                onClick={() => setLayersOpen(false)}
                className="text-[10px] font-semibold text-[#9D7BFF] hover:underline"
              >
                Done
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {LAYER_META.map((layer) => {
                const enabled = layers[layer.id];
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => onToggleLayer(layer.id)}
                    className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-colors ${
                      enabled ? 'bg-[#F3F4F8]' : 'hover:bg-[#F3F4F8]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: layer.color,
                          boxShadow: enabled ? `0 0 6px ${layer.color}` : 'none',
                        }}
                      />
                      <span className="text-[12px] font-medium text-[#141519]">{layer.label}</span>
                    </div>
                    <span
                      className={`relative h-4 w-8 rounded-full transition-colors ${
                        enabled ? 'bg-[#9D7BFF]' : 'bg-[#D1D5DB]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${
                          enabled ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Left: Zoom & Reset Controls */}
      <div className="absolute bottom-3 left-2 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => handleZoom('out')}
          aria-label="Zoom out"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#141519] shadow-card transition-transform hover:scale-105"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom('in')}
          aria-label="Zoom in"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#141519] shadow-card transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset camera"
          title="Reset view (or double-click canvas)"
          className="flex h-8 w-8 self-center items-center justify-center rounded-full bg-white/95 text-[#6B7280] shadow-card transition-transform hover:scale-105 hover:text-[#141519]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom-Center: Mouse / Touch Interaction Hint */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-white/85 px-3 py-1 text-[10px] font-medium text-[#6B7280] shadow-sm backdrop-blur-md sm:block">
        Drag: Rotate · Right-drag: Pan · Scroll: Zoom
      </div>
      <div className="pointer-events-none absolute bottom-3 left-14 z-10 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-medium text-[#6B7280] shadow-sm backdrop-blur-md sm:hidden">
        Drag · Pinch
      </div>

      {/* Bottom-Right: Selected Structure Badge */}
      <div className="pointer-events-none absolute bottom-3 right-2 z-10 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#141519] shadow-sm backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-[#9D7BFF]" />
        <span className="max-w-[130px] truncate">{selectedPartLabel}</span>
      </div>
    </div>
  );
}

useGLTF.preload('/models/anatomy-male.glb', false, true);
