import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computeLayerOffsets,
  FinishId,
  getFinishPreset,
  getViewPreset,
  LAYER_SPECS,
  ViewPresetId,
} from './sceneMath';
import {
  createBaseEditorialTexture,
  createBrushedMetalBumpTexture,
  createColorCurveTexture,
  createContactShadowTexture,
  createMaskLayerTexture,
  createOpticsReticleTexture,
} from './layerTextures';

export interface EvopixCanvasProps {
  explosion: number;
  finish: FinishId;
  viewPreset: ViewPresetId;
  activeLayerIndex: number | null;
  onSelectLayer: (index: number | null) => void;
  photoUrl: string;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedPlateShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

export function EvopixCanvas({
  explosion,
  finish,
  viewPreset,
  activeLayerIndex,
  onSelectLayer,
  photoUrl,
}: EvopixCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    explosion,
    finish,
    viewPreset,
    activeLayerIndex,
    onSelectLayer,
  });
  stateRef.current = {
    explosion,
    finish,
    viewPreset,
    activeLayerIndex,
    onSelectLayer,
  };

  const triggerRenderRef = useRef<(() => void) | null>(null);
  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(3.2, 1.35, 6.4),
    lookAt: new THREE.Vector3(0.55, 0.1, 0),
  });
  const finishDirtyRef = useRef(true);

  useEffect(() => {
    const preset = getViewPreset(viewPreset);
    cameraGoalRef.current = {
      active: true,
      pos: new THREE.Vector3(...preset.cameraPos),
      lookAt: new THREE.Vector3(...preset.lookAt),
    };
    triggerRenderRef.current?.();
  }, [viewPreset]);

  useEffect(() => {
    finishDirtyRef.current = true;
    triggerRenderRef.current?.();
  }, [finish, explosion, activeLayerIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    document.documentElement.classList.toggle('has-gpu', !isSoftwareGl);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 780;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b10);
    scene.fog = new THREE.FogExp2(0x090b10, 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(3.2, 1.35, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Studio Environment Map via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();

    // Warm/Cool 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x9ec5ff, 0x0b0f19, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(5.5, 6.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 4.2, 18);
    rimLight.position.set(-3.8, 2.2, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x60a5fa, 0.9);
    fillLight.position.set(-4.5, -1.5, 4.0);
    scene.add(fillLight);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.55, 0.1, 0);
    controls.enablePan = false;
    controls.minDistance = 4.0;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.4;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    // Shared procedural textures
    const brushedBump = createBrushedMetalBumpTexture();
    const baseTex = createBaseEditorialTexture(maxAnisotropy);
    const maskTex = createMaskLayerTexture(maxAnisotropy);
    const curveTex = createColorCurveTexture(maxAnisotropy);
    const opticsTex = createOpticsReticleTexture(maxAnisotropy);
    const contactShadowTex = createContactShadowTexture();

    // Also upgrade Layer 1 texture cleanly when local generated photo decodes
    const texLoader = new THREE.TextureLoader();
    let loadedPhotoTex: THREE.Texture | null = null;
    texLoader.load(photoUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      loadedPhotoTex = tex;
      baseOverlayMat.map = tex;
      baseOverlayMat.needsUpdate = true;
      requestRender();
    });

    // Root Studio Group shifted right on desktop so left editorial copy stays clear
    const studioRoot = new THREE.Group();
    studioRoot.position.set(1.15, 0.05, 0);
    scene.add(studioRoot);

    // 1. Grounded Anodized Studio Plinth + Contact Shadow
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(0, -1.48, 0);
    studioRoot.add(plinthGroup);

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.65, 48),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    plinthGroup.add(shadowDisc);

    const metalBaseMat = new THREE.MeshStandardMaterial({
      color: 0x161b26,
      metalness: 0.88,
      roughness: 0.34,
      bumpMap: brushedBump,
      bumpScale: 0.008,
    });
    const anodizedTrimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.92,
      roughness: 0.18,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.28,
    });

    const plinthCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.18, 48), metalBaseMat);
    plinthCyl.position.y = 0.09;
    plinthCyl.receiveShadow = !isSoftwareGl;
    plinthGroup.add(plinthCyl);

    const plinthCollar = new THREE.Mesh(
      new THREE.TorusGeometry(1.76, 0.024, 16, 64),
      anodizedTrimMat
    );
    plinthCollar.rotation.x = Math.PI / 2;
    plinthCollar.position.y = 0.185;
    plinthGroup.add(plinthCollar);

    // Pedestal mount cradle arms
    const mountArmMat = new THREE.MeshStandardMaterial({
      color: 0x1e2533,
      metalness: 0.85,
      roughness: 0.32,
    });
    const pedestalPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.48, 24), mountArmMat);
    pedestalPillar.position.y = 0.36;
    plinthGroup.add(pedestalPillar);

    // 2. Optical Layer Stack (5 composite multi-part glass & aluminum layers)
    const stackGroup = new THREE.Group();
    stackGroup.rotation.set(-0.08, -0.34, 0);
    studioRoot.add(stackGroup);

    const plateWidth = 3.1;
    const plateHeight = 2.2;
    const plateShape = createRoundedPlateShape(plateWidth, plateHeight, 0.14);
    const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
      curveSegments: 12,
    });
    plateGeo.center();

    // Frame bezel rail geometry
    const outerFrameShape = createRoundedPlateShape(plateWidth + 0.1, plateHeight + 0.1, 0.18);
    const innerHolePath = createRoundedPlateShape(plateWidth - 0.04, plateHeight - 0.04, 0.12);
    outerFrameShape.holes.push(innerHolePath);
    const frameGeo = new THREE.ExtrudeGeometry(outerFrameShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    frameGeo.center();

    const decalGeo = new THREE.PlaneGeometry(plateWidth - 0.16, plateHeight - 0.16);
    const bracketGeo = new THREE.BoxGeometry(0.14, 0.14, 0.11);

    const baseOverlayMat = new THREE.MeshStandardMaterial({
      map: baseTex,
      roughness: 0.35,
      metalness: 0.05,
    });

    const layerTextures = [baseTex, maskTex, curveTex, maskTex, opticsTex];
    const layerGroups: THREE.Group[] = [];
    const glassMaterials: THREE.MeshPhysicalMaterial[] = [];
    const frameMaterials: THREE.MeshStandardMaterial[] = [];
    const raycastTargets: THREE.Mesh[] = [];

    LAYER_SPECS.forEach((spec, idx) => {
      const layerGroup = new THREE.Group();
      stackGroup.add(layerGroup);
      layerGroups.push(layerGroup);

      // Distinct glass material per layer so finishes & selection states render cleanly
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: idx === 0 ? 0x1e293b : 0x9bd6ff,
        metalness: 0.02,
        roughness: idx === 0 ? 0.42 : 0.09,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        ior: 1.52,
        thickness: 0.35,
        transmission: isSoftwareGl || idx === 0 ? 0 : 0.84,
        transparent: idx !== 0,
        opacity: idx === 0 ? 1 : isSoftwareGl ? 0.14 : 0.86,
        depthWrite: idx === 0,
      });
      glassMaterials.push(glassMat);

      const plateMesh = new THREE.Mesh(plateGeo, glassMat);
      plateMesh.castShadow = !isSoftwareGl;
      plateMesh.receiveShadow = !isSoftwareGl;
      plateMesh.renderOrder = idx * 2;
      plateMesh.userData.layerIndex = idx;
      layerGroup.add(plateMesh);
      raycastTargets.push(plateMesh);

      // Brushed aluminum outer frame bezel
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x263144,
        metalness: 0.88,
        roughness: 0.28,
        bumpMap: brushedBump,
        bumpScale: 0.004,
        emissive: new THREE.Color(spec.tintHex),
        emissiveIntensity: 0.18,
      });
      frameMaterials.push(frameMat);

      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      layerGroup.add(frameMesh);

      // 4 machined corner clamp brackets for rich multi-part silhouette
      const corners: [number, number][] = [
        [-plateWidth / 2 - 0.02, plateHeight / 2 + 0.02],
        [plateWidth / 2 + 0.02, plateHeight / 2 + 0.02],
        [-plateWidth / 2 - 0.02, -plateHeight / 2 - 0.02],
        [plateWidth / 2 + 0.02, -plateHeight / 2 - 0.02],
      ];
      for (const [cx, cy] of corners) {
        const bracket = new THREE.Mesh(bracketGeo, mountArmMat);
        bracket.position.set(cx, cy, 0);
        layerGroup.add(bracket);
      }

      // Layer artwork / graphic plane
      const overlayMat =
        idx === 0
          ? baseOverlayMat
          : new THREE.MeshBasicMaterial({
              map: layerTextures[idx],
              transparent: true,
              opacity: idx === 4 ? 0.56 : 0.52,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -1,
            });
      const decalMesh = new THREE.Mesh(decalGeo, overlayMat);
      decalMesh.position.z = 0.048;
      decalMesh.renderOrder = idx * 2 + 1;
      layerGroup.add(decalMesh);
    });

    // 3. Orbiting Optical Calibration Prisms
    const prismGroup = new THREE.Group();
    studioRoot.add(prismGroup);
    const prismGeo = new THREE.OctahedronGeometry(0.16, 0);
    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      metalness: 0.1,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.72,
    });
    const prismPositions: [number, number, number][] = [
      [-2.35, 1.15, 0.75],
      [2.25, -0.75, 0.9],
      [2.05, 1.35, -0.85],
    ];
    const prisms = prismPositions.map(([px, py, pz]) => {
      const m = new THREE.Mesh(prismGeo, prismMat);
      m.position.set(px, py, pz);
      prismGroup.add(m);
      return m;
    });

    // Pointer parallax & Raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let hoveredIndex: number | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    function updatePointerNdc(e: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    let lastHoverCheck = 0;
    function onPointerMove(e: PointerEvent) {
      updatePointerNdc(e);
      pointerOffsetX = pointerNdc.x * 0.14;
      pointerOffsetY = pointerNdc.y * 0.08;

      const now = performance.now();
      if (now - lastHoverCheck > 60) {
        lastHoverCheck = now;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(raycastTargets, false);
        const nextHover = hits.length > 0 ? (hits[0].object.userData.layerIndex as number) : null;
        if (nextHover !== hoveredIndex) {
          hoveredIndex = nextHover;
          renderer.domElement.style.cursor = hoveredIndex !== null ? 'pointer' : 'grab';
        }
      }
      requestRender();
    }

    function onPointerDown(e: PointerEvent) {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    }

    function onPointerUp(e: PointerEvent) {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Dragged camera, not a click

      updatePointerNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length > 0) {
        const clickedIdx = hits[0].object.userData.layerIndex as number;
        const curr = stateRef.current.activeLayerIndex;
        stateRef.current.onSelectLayer(curr === clickedIdx ? null : clickedIdx);
      }
    }

    function onControlStart() {
      cameraGoalRef.current.active = false;
      requestRender();
    }

    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', () => requestRender());
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Current animated layer offsets
    const currentOffsets = LAYER_SPECS.map(() => ({ x: 0, y: 0, z: 0, scale: 1 }));
    let currentRotX = -0.08;
    let currentRotY = -0.34;

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function applyFinishIfDirty() {
      if (!finishDirtyRef.current) return;
      finishDirtyRef.current = false;
      const f = getFinishPreset(stateRef.current.finish);
      rimLight.color.setHex(f.rimLightHex);
      anodizedTrimMat.color.setHex(f.edgeGlowHex);
      anodizedTrimMat.emissive.setHex(f.edgeGlowHex);
      prismMat.color.setHex(f.glassTintHex);

      glassMaterials.forEach((mat, idx) => {
        if (idx === 0) return;
        mat.color.setHex(f.glassTintHex);
        mat.roughness = f.roughness + idx * 0.015;
      });
    }

    function stepScene(dt: number, elapsedSec: number): boolean {
      applyFinishIfDirty();

      const { explosion: targetExp, activeLayerIndex: activeIdx } = stateRef.current;
      const targets = computeLayerOffsets(targetExp, activeIdx, LAYER_SPECS.length);
      let stillMoving = false;

      for (let i = 0; i < LAYER_SPECS.length; i++) {
        const cur = currentOffsets[i];
        const tgt = targets[i];
        cur.x = THREE.MathUtils.damp(cur.x, tgt.x, 8, dt);
        cur.y = THREE.MathUtils.damp(cur.y, tgt.y, 8, dt);
        cur.z = THREE.MathUtils.damp(cur.z, tgt.z, 8, dt);
        cur.scale = THREE.MathUtils.damp(cur.scale, tgt.scale, 8, dt);

        if (
          Math.abs(cur.x - tgt.x) > 0.002 ||
          Math.abs(cur.y - tgt.y) > 0.002 ||
          Math.abs(cur.z - tgt.z) > 0.002 ||
          Math.abs(cur.scale - tgt.scale) > 0.002
        ) {
          stillMoving = true;
        }

        const lg = layerGroups[i];
        lg.position.set(cur.x, cur.y, cur.z);
        lg.scale.setScalar(cur.scale);

        const isActive = activeIdx === i;
        const isHovered = hoveredIndex === i;
        frameMaterials[i].emissiveIntensity = isActive ? 0.85 : isHovered ? 0.45 : 0.14;
      }

      // Smooth stack tilt toward pointer
      const targetRotX = -0.08 + pointerOffsetY;
      const targetRotY = -0.34 + pointerOffsetX;
      currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 6, dt);
      currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 6, dt);
      if (Math.abs(currentRotX - targetRotX) > 0.001 || Math.abs(currentRotY - targetRotY) > 0.001) {
        stillMoving = true;
      }
      const breatheY = isSoftwareGl ? 0 : Math.sin(elapsedSec * 1.1) * 0.045;
      stackGroup.rotation.set(currentRotX, currentRotY, 0);
      stackGroup.position.y = breatheY;

      // Orbit prisms gently on GPU
      if (!isSoftwareGl) {
        prisms.forEach((p, idx) => {
          p.rotation.y = elapsedSec * (0.45 + idx * 0.15);
          p.rotation.x = elapsedSec * 0.3;
          p.position.y = prismPositions[idx][1] + Math.sin(elapsedSec * 1.2 + idx * 2) * 0.12;
        });
      }

      // Smooth damped camera preset transition
      if (cameraGoalRef.current.active) {
        _targetCamPos.copy(cameraGoalRef.current.pos);
        _targetLookAt.copy(cameraGoalRef.current.lookAt);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 6, dt);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.015 &&
          controls.target.distanceTo(_targetLookAt) < 0.015
        ) {
          cameraGoalRef.current.active = false;
        } else {
          stillMoving = true;
        }
      }

      controls.update();
      return stillMoving;
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const stillMoving = stepScene(dt, now / 1000);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || stillMoving || !isSoftwareGl)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    triggerRenderRef.current = requestRender;

    // Pre-warm shaders on GPU, skip on Software WebGL
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Responsive resize
    function handleResize() {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 780;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      // Center stack horizontally & scale slightly on mobile so full sculpture stays framed
      const isNarrow = w < 900;
      studioRoot.position.set(isNarrow ? 0 : 1.15, isNarrow ? -0.45 : 0.05, 0);
      studioRoot.scale.setScalar(isNarrow ? 0.72 : 1.0);
      requestRender();
    }
    handleResize();
    window.addEventListener('resize', handleResize);

    // WebGL context loss safety
    function onContextLost(e: Event) {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    }
    function onContextRestored() {
      requestRender();
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      // Dispose geometries, materials, textures
      plateGeo.dispose();
      frameGeo.dispose();
      decalGeo.dispose();
      bracketGeo.dispose();
      prismGeo.dispose();
      shadowDisc.geometry.dispose();
      plinthCyl.geometry.dispose();
      plinthCollar.geometry.dispose();
      pedestalPillar.geometry.dispose();

      glassMaterials.forEach((m) => m.dispose());
      frameMaterials.forEach((m) => m.dispose());
      metalBaseMat.dispose();
      anodizedTrimMat.dispose();
      mountArmMat.dispose();
      prismMat.dispose();
      baseOverlayMat.dispose();

      brushedBump.dispose();
      baseTex.dispose();
      maskTex.dispose();
      curveTex.dispose();
      opticsTex.dispose();
      contactShadowTex.dispose();
      loadedPhotoTex?.dispose();
      envTexture.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [photoUrl]);

  return (
    <div
      ref={mountRef}
      data-testid="evopix-3d-canvas"
      data-active-layer={activeLayerIndex ?? 'none'}
      data-explosion={Math.round(explosion * 100)}
      data-finish={finish}
      data-preset={viewPreset}
      className="w-full h-full select-none"
      aria-label="Interactive 3D Evopix optical layer stack viewport"
    />
  );
}
