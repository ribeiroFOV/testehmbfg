import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { KTX2Loader } from "three-stdlib";
import burgerBuilderModel from "@/assets/models/realistic-layered-burger.glb.asset.json";
import basisJS from "@/assets/models/basis_transcoder.js.asset.json";
import basisWasm from "@/assets/models/basis_transcoder.wasm.asset.json";

export type BurgerIngredient = "patty" | "cheese" | "lettuce" | "tomato";
export type BurgerLayer = { id: number; k: BurgerIngredient };
type PartKind = BurgerIngredient | "heel" | "crown";

type BurgerPart = {
  kind: PartKind;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  position: [number, number, number];
  quaternion: [number, number, number, number];
  scale: [number, number, number];
};

type PreparedModel = {
  parts: BurgerPart[];
  baseY: Record<PartKind, number>;
  thickness: Record<PartKind, number>;
  normalizeScale: number;
  normalizePosition: [number, number, number];
};

const PART_NAMES: Record<PartKind, RegExp> = {
  heel: /^CB_Heel/,
  crown: /^CB_Crown/,
  patty: /^CB_Patty/,
  cheese: /^CB_Cheese/,
  lettuce: /^CB_Lettuce/,
  tomato: /^CB_Tomato/,
};

function prepareModel(scene: THREE.Group): PreparedModel {
  const clone = scene.clone(true);
  clone.updateMatrixWorld(true);
  const container = new THREE.Group();
  const parts: BurgerPart[] = [];

  clone.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const entry = (Object.entries(PART_NAMES) as [PartKind, RegExp][]).find(([, pattern]) => pattern.test(object.name));
    if (!entry) return;
    const sourceMaterial = Array.isArray(object.material) ? object.material[0] : object.material;
    if (!sourceMaterial) throw new Error(`O ingrediente ${entry[0]} não possui material.`);
    const material = sourceMaterial.clone();
    if (material instanceof THREE.MeshStandardMaterial) material.envMapIntensity = 0.65;

    const mesh = new THREE.Mesh(object.geometry, material);
    object.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
    container.add(mesh);
    parts.push({
      kind: entry[0],
      geometry: object.geometry,
      material,
      position: mesh.position.toArray(),
      quaternion: mesh.quaternion.toArray(),
      scale: mesh.scale.toArray(),
    });
  });

  if (!parts.length) throw new Error("Nenhuma parte do cheeseburger foi encontrada no modelo.");

  container.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(container);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const normalizeScale = 3.25 / size.x;
  const normalizePosition: [number, number, number] = [-center.x * normalizeScale, -bounds.min.y * normalizeScale, -center.z * normalizeScale];
  container.scale.setScalar(normalizeScale);
  container.position.set(...normalizePosition);
  container.updateMatrixWorld(true);

  const baseY = Object.fromEntries(Object.keys(PART_NAMES).map((key) => [key, Number.POSITIVE_INFINITY])) as Record<PartKind, number>;
  const maxY = Object.fromEntries(Object.keys(PART_NAMES).map((key) => [key, Number.NEGATIVE_INFINITY])) as Record<PartKind, number>;

  container.children.forEach((object, index) => {
    const part = parts[index];
    if (!part) return;
    const box = new THREE.Box3().setFromObject(object);
    baseY[part.kind] = Math.min(baseY[part.kind], box.min.y);
    maxY[part.kind] = Math.max(maxY[part.kind], box.max.y);
  });

  const thickness = Object.fromEntries(
    Object.keys(PART_NAMES).map((key) => {
      const kind = key as PartKind;
      return [kind, Math.max(0.06, maxY[kind] - baseY[kind])];
    }),
  ) as Record<PartKind, number>;

  return { parts, baseY, thickness, normalizeScale, normalizePosition };
}

function AnimatedLayer({ y, children }: { y: number; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const current = useRef(y);
  const invalidate = useThree((state) => state.invalidate);

  useFrame((_, delta) => {
    if (!group.current) return;
    current.current = THREE.MathUtils.damp(current.current, y, 11, Math.min(delta, 0.05));
    group.current.position.y = current.current;
    if (Math.abs(current.current - y) > 0.001) invalidate();
  });

  return <group ref={group} position={[0, y, 0]}>{children}</group>;
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    onReady();
  });
  return null;
}

function BurgerModel({ layers, exploded, onRemove, onReady, onHeightChange }: {
  layers: BurgerLayer[];
  exploded: boolean;
  onRemove: (id: number) => void;
  onReady: () => void;
  onHeightChange: (height: number) => void;
}) {
  const renderer = useThree((state) => state.gl);
  const textureLoader = useMemo(() => {
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => url.endsWith("basis_transcoder.js") ? basisJS.url : url.endsWith("basis_transcoder.wasm") ? basisWasm.url : url);
    return new KTX2Loader(manager).setTranscoderPath("/basis/").detectSupport(renderer);
  }, [renderer]);
  const { scene } = useGLTF(burgerBuilderModel.url, false, true, (loader) => loader.setKTX2Loader(textureLoader));
  useEffect(() => () => { textureLoader.dispose(); }, [textureLoader]);
  const model = useMemo(() => prepareModel(scene), [scene]);

  useEffect(() => () => {
    model.parts.forEach(({ material }) => material.dispose());
  }, [model]);

  const gap = exploded ? 0.42 : 0;
  let stackY = model.thickness.heel * 0.88;
  const positionedLayers = layers.map((layer) => {
    const y = stackY;
    stackY += model.thickness[layer.k] * (layer.k === "cheese" ? 0.3 : 0.8) + gap;
    return { layer, y };
  });
  const crownY = stackY + (layers.length ? model.thickness[layers[layers.length - 1]?.k ?? "patty"] * 0.08 : 0);

  useEffect(() => {
    onHeightChange(crownY + model.thickness.crown);
  }, [crownY, model.thickness.crown, onHeightChange]);

  const renderPart = (part: BurgerPart, index: number, y: number, layerId?: number) => {
    const key = `${layerId ?? part.kind}-${part.kind}-${index}`;
    const click = (event: ThreeEvent<MouseEvent>) => {
      if (layerId === undefined || event.delta > 5) return;
      event.stopPropagation();
      onRemove(layerId);
    };
    return (
      <AnimatedLayer key={key} y={y - model.baseY[part.kind]}>
        <group scale={model.normalizeScale} position={model.normalizePosition}>
          <mesh
            geometry={part.geometry}
            material={part.material}
            position={part.position}
            quaternion={part.quaternion}
            scale={part.scale}
            castShadow
            receiveShadow
            onClick={click}
          />
        </group>
      </AnimatedLayer>
    );
  };

  return (
    <group rotation={[0, -0.28, 0]}>
      {model.parts.map((part, index) => part.kind === "heel" ? renderPart(part, index, 0) : null)}
      {positionedLayers.map(({ layer, y }) => model.parts.map((part, index) => part.kind === layer.k ? renderPart(part, index, y, layer.id) : null))}
      {model.parts.map((part, index) => part.kind === "crown" ? renderPart(part, index, crownY) : null)}
      <ReadySignal onReady={onReady} />
    </group>
  );
}

function CameraAdjustment({ contentHeight }: { contentHeight: number }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as { target: THREE.Vector3; update: () => void } | null;
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!controls || !(camera instanceof THREE.PerspectiveCamera)) return;
    const targetY = Math.max(1.05, contentHeight * 0.46);
    const direction = camera.position.clone().sub(controls.target).normalize();
    const fitDistance = contentHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))) * 1.28;
    const distance = Math.max(7.4, fitDistance);
    controls.target.set(0, targetY, 0);
    camera.position.copy(controls.target).add(direction.multiplyScalar(distance));
    camera.updateProjectionMatrix();
    controls.update();
    invalidate();
  }, [camera, contentHeight, controls, invalidate]);

  return null;
}

export function RealisticBurger({ layers, exploded, onRemove, resetKey }: {
  layers: BurgerLayer[];
  exploded: boolean;
  onRemove: (id: number) => void;
  resetKey: number;
}) {
  const [ready, setReady] = useState(false);
  const [contentHeight, setContentHeight] = useState(2.4);

  return (
    <div className="relative h-[480px] w-full sm:h-[540px]" data-scene-ready={ready ? "true" : undefined}>
      {!ready && (
        <div className="absolute inset-0 z-10 grid place-items-center rounded-3xl bg-ink-soft text-sm text-ink-muted">
          Preparando seu burger…
        </div>
      )}
      <Canvas
        shadows
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [4.4, 3.1, 5.8], fov: 34 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.9 }}
      >
        <ambientLight intensity={0.48} />
        <directionalLight
          position={[-3.5, 6, 4]}
          intensity={2.2}
          color="#fff1d6"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={5}
          shadow-camera-bottom={-3}
          shadow-bias={-0.00025}
        />
        <directionalLight position={[4, 2, -3]} intensity={1.15} color="#d8e4ed" />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={3} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[5, 5, 1]} />
          <Lightformer form="rect" intensity={2} color="#ffe4b5" position={[-4, 2, 2]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
          <Lightformer form="rect" intensity={1.4} color="#d9e6ef" position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <BurgerModel layers={layers} exploded={exploded} onRemove={onRemove} onReady={() => setReady(true)} onHeightChange={setContentHeight} />
        </Suspense>
        <group position={[0, -0.13, 0]}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[1.95, 2.02, 0.13, 96]} />
            <meshStandardMaterial color="#e9e1d4" roughness={0.3} metalness={0.03} />
          </mesh>
          <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.78, 0.035, 12, 96]} />
            <meshStandardMaterial color="#f4eee5" roughness={0.24} />
          </mesh>
        </group>
        <ContactShadows position={[0, -0.045, 0]} opacity={0.42} scale={8} blur={2.6} far={4} color="#28170e" />
        <OrbitControls
          key={resetKey}
          makeDefault
          target={[0, 1.05, 0]}
          enablePan={false}
          enableDamping
          dampingFactor={0.075}
          minDistance={4.4}
          maxDistance={16}
          minPolarAngle={0.28}
          maxPolarAngle={Math.PI / 2.05}
        />
        <CameraAdjustment contentHeight={contentHeight} />
      </Canvas>
    </div>
  );
}

