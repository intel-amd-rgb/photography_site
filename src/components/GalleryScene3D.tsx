import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { WeddingPhoto } from '../data/weddings';
import {
  DEFAULT_FRAME_CONFIG,
  computeFrameDimensions,
  getFrameFinishPreset,
  getMatColorPreset,
  getMatWidthPreset,
  type FrameConfig,
} from '../utils/galleryMath';
import {
  PHOTO_STAGE_ANCHORS,
  SCROLL_CHAPTERS,
  evaluateFrameChapterState,
  evaluateScrollCamera,
  evaluateSculptureState,
  evaluateTitleParallaxState,
  getActiveChapterIndex,
} from '../utils/scrollChoreography';
import {
  createChapterTitleTexture,
  createContactShadowTexture,
  createGalleryFloorTextures,
  createMatboardTexture,
  createPlaqueTexture,
} from '../utils/proceduralTextures';

export type InteractionMode = 'scroll' | 'orbit';

interface GalleryScene3DProps {
  photos: WeddingPhoto[];
  frameConfig: FrameConfig;
  interactionMode: InteractionMode;
  targetScrollProgressRef: React.MutableRefObject<number>;
  resetOrbitTrigger: number;
  onActiveChapterChange: (chapterIndex: number) => void;
  onSelectPhoto: (index: number) => void;
  onWebGLUnavailable: () => void;
  onToggleMode?: () => void;
  useExternalProgress?: boolean;
  monochrome?: boolean;
}

interface FrameRig {
  group: THREE.Group;
  backMesh: THREE.Mesh;
  topRail: THREE.Mesh;
  bottomRail: THREE.Mesh;
  leftRail: THREE.Mesh;
  rightRail: THREE.Mesh;
  matMesh: THREE.Mesh;
  filetMesh: THREE.Mesh;
  photoMesh: THREE.Mesh;
  photoMaterial: THREE.MeshStandardMaterial;
  plaqueMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  shadowMesh: THREE.Mesh;
  titleMesh: THREE.Mesh;
  titleMat: THREE.MeshBasicMaterial;
  colorTex: THREE.Texture | null;
  bwTex: THREE.Texture | null;
  dimsW: number;
  dimsH: number;
  frameDepth: number;
  brassThickness: number;
  index: number;
}

interface SculptureRig {
  group: THREE.Group;
  chapterCenter: number;
  basePosition: { x: number; y: number; z: number };
  seed: number;
  persistAtFinale: boolean;
  lockFacing?: boolean;
  innerRotators: THREE.Object3D[];
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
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

function createCrystalPrismGeometry(height: number, radius: number): THREE.BufferGeometry {
  const geo = new THREE.OctahedronGeometry(radius, 0);
  geo.scale(0.68, height / (radius * 2), 0.68);
  geo.computeVertexNormals();
  return geo;
}

function createMonochromeTexture(
  sourceTex: THREE.Texture,
  maxAnisotropy: number
): THREE.CanvasTexture | null {
  try {
    const img = sourceTex.image as HTMLImageElement | ImageBitmap | undefined;
    if (!img || !('width' in img) || !img.width || !img.height) return null;
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      // Classic silver-gelatin luminance + gentle editorial contrast curve
      let lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      lum = Math.max(0, Math.min(1, (lum - 0.5) * 1.14 + 0.5));
      const v = Math.round(lum * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(imgData, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  } catch {
    return null;
  }
}

export function GalleryScene3D({
  photos,
  frameConfig,
  interactionMode,
  targetScrollProgressRef,
  resetOrbitTrigger,
  onActiveChapterChange,
  onSelectPhoto,
  onWebGLUnavailable,
  onToggleMode,
  useExternalProgress = false,
  monochrome = false,
}: GalleryScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const callbacksRef = useRef({
    onActiveChapterChange,
    onSelectPhoto,
    onWebGLUnavailable,
    onToggleMode,
  });
  callbacksRef.current = {
    onActiveChapterChange,
    onSelectPhoto,
    onWebGLUnavailable,
    onToggleMode,
  };

  const stateRef = useRef({
    interactionMode,
    photos,
    frameConfig,
    useExternalProgress,
    monochrome,
  });
  stateRef.current = {
    interactionMode,
    photos,
    frameConfig,
    useExternalProgress,
    monochrome,
  };

  const apiRef = useRef<{
    setMode: (mode: InteractionMode) => void;
    setFrameConfig: (config: FrameConfig) => void;
    setMonochrome: (enabled: boolean) => void;
    notifyScroll: () => void;
    resetOrbit: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      callbacksRef.current.onWebGLUnavailable();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D Scroll Celebrations Photography Gallery'
    );
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 2 : 8);

    const scene = new THREE.Scene();
    const galleryWhiteBg = 0xf6f6f4;
    scene.background = new THREE.Color(galleryWhiteBg);
    scene.fog = new THREE.FogExp2(galleryWhiteBg, 0.018);

    // Studio environment map for rich brushed gold & crystal prism reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 180);
    const initMobile = width < 768;
    const initCam = evaluateScrollCamera(targetScrollProgressRef.current, initMobile);
    camera.position.set(initCam.position.x, initCam.position.y, initCam.position.z);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enabled = stateRef.current.interactionMode === 'orbit';
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 24.0;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.target.set(initCam.lookAt.x, initCam.lookAt.y, initCam.lookAt.z);
    controls.update();

    // Bright architectural white gallery studio lighting rig
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(8, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 45;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8d8d2, 0.92);
    hemiLight.position.set(0, 24, -48);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xeaeae6, 0.65);
    rimLight.position.set(-10, 8, -4);
    scene.add(rimLight);

    const heroSpotLight = new THREE.PointLight(0xffffff, 0.9, 24, 2);
    heroSpotLight.position.set(initCam.position.x, initCam.position.y + 2.2, initCam.position.z - 2.0);
    scene.add(heroSpotLight);

    const disposables: { dispose: () => void }[] = [envTarget];
    const register = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    const floorTextures = createGalleryFloorTextures(maxAnisotropy);
    floorTextures.map.wrapS = THREE.RepeatWrapping;
    floorTextures.map.wrapT = THREE.RepeatWrapping;
    floorTextures.map.repeat.set(2, 9);
    floorTextures.bumpMap.wrapS = THREE.RepeatWrapping;
    floorTextures.bumpMap.wrapT = THREE.RepeatWrapping;
    floorTextures.bumpMap.repeat.set(2, 9);
    floorTextures.roughnessMap.wrapS = THREE.RepeatWrapping;
    floorTextures.roughnessMap.wrapT = THREE.RepeatWrapping;
    floorTextures.roughnessMap.repeat.set(2, 9);
    register(floorTextures.map);
    register(floorTextures.bumpMap);
    register(floorTextures.roughnessMap);

    const contactShadowTex = register(createContactShadowTexture());
    const matboardTex = register(createMatboardTexture(maxAnisotropy));

    const floorMaterial = register(
      new THREE.MeshStandardMaterial({
        map: floorTextures.map,
        bumpMap: floorTextures.bumpMap,
        bumpScale: 0.012,
        roughnessMap: floorTextures.roughnessMap,
        roughness: 0.88,
        metalness: 0.02,
        envMapIntensity: 0.14,
        color: 0xffffff,
      })
    );

    // Customizable shared PBR material for ALL gallery frames (swapped live by Frame Studio!)
    const initFinish = getFrameFinishPreset(stateRef.current.frameConfig.finish);
    const frameFinishMaterial = register(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(initFinish.color),
        metalness: initFinish.metalness,
        roughness: initFinish.roughness,
        clearcoat: initFinish.clearcoat,
      })
    );

    // Sculptural jet black & brushed chrome materials matching the white & black museum aesthetic
    const sculptureGoldMat = register(
      new THREE.MeshPhysicalMaterial({
        color: 0x171717,
        metalness: 0.65,
        roughness: 0.24,
        clearcoat: 0.45,
      })
    );

    const brassInlayMat = register(
      new THREE.MeshStandardMaterial({
        color: 0xa8a8a2,
        metalness: 0.25,
        roughness: 0.58,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );

    const walnutMaterial = register(
      new THREE.MeshStandardMaterial({
        color: 0x1c1c1a,
        roughness: 0.72,
        metalness: 0.08,
      })
    );

    // Customizable shared matboard material
    const initMat = getMatColorPreset(stateRef.current.frameConfig.matColor);
    const matboardMaterial = register(
      new THREE.MeshStandardMaterial({
        map: initMat.useLinenTexture ? matboardTex : null,
        color: new THREE.Color(initMat.color),
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.08,
      })
    );

    const crystalMaterial = register(
      new THREE.MeshPhysicalMaterial({
        color: 0xe8e8e4,
        emissive: 0x1a1a1a,
        emissiveIntensity: 0.06,
        metalness: 0.15,
        roughness: 0.1,
        transmission: isSoftwareGl ? 0 : 0.76,
        transparent: true,
        opacity: isSoftwareGl ? 0.52 : 1,
        ior: 1.55,
        thickness: 0.6,
        clearcoat: 1.0,
        envMapIntensity: 1.15,
      })
    );

    // Continuous dark obsidian floor spanning Arrival (z=+18) through Finale (z=-126)
    const floorGeo = register(new THREE.PlaneGeometry(54, 152));
    const floorMesh = new THREE.Mesh(floorGeo, floorMaterial);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, -54);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Twin thin brushed-gold guide rails down the 10-chapter gallery corridor
    const railGeo = register(new THREE.BoxGeometry(0.032, 0.014, 114));
    [-4.1, 4.1].forEach((rx) => {
      const rail = new THREE.Mesh(railGeo, brassInlayMat);
      rail.position.set(rx, 0.014, -47);
      scene.add(rail);
    });

    // Opening arrival ring & Finale amphitheater ring inlay
    const arrivalRingGeo = register(new THREE.RingGeometry(2.05, 2.13, 72));
    const arrivalRing = new THREE.Mesh(arrivalRingGeo, brassInlayMat);
    arrivalRing.rotation.x = -Math.PI / 2;
    arrivalRing.position.set(0, 0.018, 0.8);
    scene.add(arrivalRing);

    const finaleRingGeo = register(new THREE.RingGeometry(9.8, 9.95, 96));
    const finaleRing = new THREE.Mesh(finaleRingGeo, brassInlayMat);
    finaleRing.rotation.x = -Math.PI / 2;
    finaleRing.position.set(0, 0.018, -108);
    scene.add(finaleRing);

    const stageMarkGeo = register(new THREE.RingGeometry(1.15, 1.2, 48));
    PHOTO_STAGE_ANCHORS.forEach((anchor) => {
      const mark = new THREE.Mesh(stageMarkGeo, brassInlayMat);
      mark.rotation.x = -Math.PI / 2;
      mark.position.set(anchor.x, 0.016, anchor.z);
      scene.add(mark);
    });

    // ------------------------------------------------------------------
    // Procedural 3D Sculptures Added & Animated Across 10 Scroll Chapters
    // ------------------------------------------------------------------
    const sculptures: SculptureRig[] = [];
    const ringLargeGeo = register(new THREE.TorusGeometry(0.76, 0.056, 20, 72));
    const ringMedGeo = register(new THREE.TorusGeometry(0.56, 0.044, 18, 64));
    const ringSmallGeo = register(new THREE.TorusGeometry(0.4, 0.032, 16, 48));
    const crystalTallGeo = register(createCrystalPrismGeometry(1.55, 0.42));
    const crystalMedGeo = register(createCrystalPrismGeometry(0.95, 0.28));
    const crystalSmallGeo = register(createCrystalPrismGeometry(0.55, 0.18));
    const goldBandGeo = register(new THREE.TorusGeometry(0.22, 0.018, 10, 32));
    const orbitalHaloGeo = register(new THREE.TorusGeometry(2.55, 0.022, 12, 80));
    const shadowDiscGeo = register(new THREE.CircleGeometry(1.45, 32));
    const shadowDiscMat = register(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
    );

    // 0. Arrival Hero Centerpiece (floats cleanly above Danilo & Sharon editorial headline)
    const heroRingsGroup = new THREE.Group();
    heroRingsGroup.position.set(0, 3.68, 0.8);
    const heroR1 = new THREE.Mesh(ringLargeGeo, sculptureGoldMat);
    heroR1.rotation.set(0.35, 0.45, 0);
    heroRingsGroup.add(heroR1);

    const heroR2 = new THREE.Mesh(ringMedGeo, sculptureGoldMat);
    heroR2.position.set(0.38, 0.12, 0.05);
    heroR2.rotation.set(-0.4, -0.55, 0.2);
    heroRingsGroup.add(heroR2);

    const heroCrystalCore = new THREE.Mesh(crystalMedGeo, crystalMaterial);
    heroCrystalCore.position.set(0.1, 0.06, 0);
    heroRingsGroup.add(heroCrystalCore);

    const heroFloorShadow = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    heroFloorShadow.rotation.x = -Math.PI / 2;
    heroFloorShadow.position.set(0, 0.019, 0.8);
    scene.add(heroFloorShadow);
    scene.add(heroRingsGroup);

    // Dynamic chapter sculptures matching alternating editorial rhythm for all 10 chapters
    PHOTO_STAGE_ANCHORS.forEach((anchor, i) => {
      const chIndex = i + 1;
      const sideSign = anchor.x >= 0 ? 1 : -1;
      const variant = i % 4;
      const group = new THREE.Group();
      const rotators: THREE.Object3D[] = [];
      let basePosition = { x: anchor.x + sideSign * 2.1, y: anchor.y, z: anchor.z - 0.3 };

      if (variant === 0) {
        // Twin faceted crystal monoliths with gold ring band
        const a = new THREE.Mesh(crystalTallGeo, crystalMaterial);
        a.position.set(-0.42, 0, 0.2);
        a.rotation.z = 0.08;
        const band = new THREE.Mesh(goldBandGeo, sculptureGoldMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = -0.25;
        a.add(band);
        const b = new THREE.Mesh(crystalMedGeo, crystalMaterial);
        b.position.set(0.35, -0.35, -0.22);
        b.rotation.set(0.12, 0.5, -0.14);
        group.add(a, b);
        rotators.push(a, b);
        basePosition = { x: anchor.x + sideSign * 2.05, y: 1.55, z: anchor.z - 0.35 };
      } else if (variant === 1) {
        // Interlocking gold ring pair + crystal core
        const rA = new THREE.Mesh(ringLargeGeo, sculptureGoldMat);
        rA.rotation.set(0.4, 0.1, 0.2);
        const rB = new THREE.Mesh(ringMedGeo, brassInlayMat);
        rB.position.set(0.32, 0.18, 0.15);
        rB.rotation.set(-0.35, 0.9, -0.15);
        const core = new THREE.Mesh(crystalSmallGeo, crystalMaterial);
        group.add(rA, rB, core);
        rotators.push(rA, rB, core);
      } else if (variant === 2) {
        // Orbital halo of 6 crystal prisms positioned cleanly behind the exhibit frame
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const prism = new THREE.Mesh(crystalSmallGeo, crystalMaterial);
          prism.position.set(Math.cos(a) * 2.55, Math.sin(a) * 1.5, 0);
          prism.rotation.set(a, a * 0.6, 0.2);
          group.add(prism);
          rotators.push(prism);
        }
        const halo = new THREE.Mesh(orbitalHaloGeo, brassInlayMat);
        group.add(halo);
        basePosition = { x: anchor.x, y: anchor.y, z: anchor.z - 1.05 };
      } else {
        // Concentric gyroscopic gold & crystal rings
        const gOuter = new THREE.Mesh(ringLargeGeo, sculptureGoldMat);
        gOuter.scale.setScalar(1.16);
        const gMid = new THREE.Mesh(ringMedGeo, brassInlayMat);
        gMid.scale.setScalar(1.12);
        gMid.rotation.y = Math.PI / 2;
        const gInner = new THREE.Mesh(ringSmallGeo, crystalMaterial);
        gInner.rotation.x = Math.PI / 3;
        group.add(gOuter, gMid, gInner);
        rotators.push(gOuter, gMid, gInner);
      }

      scene.add(group);
      sculptures.push({
        group,
        chapterCenter: SCROLL_CHAPTERS[chIndex].center,
        basePosition,
        seed: chIndex,
        persistAtFinale: false,
        lockFacing: variant === 2,
        innerRotators: rotators,
      });
    });

    // Finale Crown Centerpiece: Grand Interlocking Gold Rings & Crystal Prism
    const finaleGroup = new THREE.Group();
    const fRing1 = new THREE.Mesh(ringLargeGeo, sculptureGoldMat);
    fRing1.scale.setScalar(1.72);
    fRing1.rotation.set(0.28, 0.35, 0);
    const fRing2 = new THREE.Mesh(ringLargeGeo, brassInlayMat);
    fRing2.scale.setScalar(1.42);
    fRing2.position.set(0.5, 0.25, 0.2);
    fRing2.rotation.set(-0.35, -0.65, 0.2);
    const fPrism = new THREE.Mesh(crystalTallGeo, crystalMaterial);
    fPrism.scale.setScalar(1.12);
    finaleGroup.add(fRing1, fRing2, fPrism);
    scene.add(finaleGroup);
    sculptures.push({
      group: finaleGroup,
      chapterCenter: SCROLL_CHAPTERS[SCROLL_CHAPTERS.length - 1].center,
      basePosition: { x: 0, y: 3.0, z: -105.0 },
      seed: 12,
      persistAtFinale: true,
      innerRotators: [fRing1, fRing2, fPrism],
    });

    // Minimalist matte black dust motes floating through the white gallery corridor
    const moteCount = 140;
    const moteGeo = register(new THREE.SphereGeometry(0.018, 6, 6));
    const moteMat = register(
      new THREE.MeshBasicMaterial({
        color: 0x222222,
        transparent: true,
        opacity: 0.2,
      })
    );
    const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < moteCount; i++) {
      const z = 8 - (i / moteCount) * 124;
      const x = Math.sin(i * 2.31) * 6.4;
      const y = 0.8 + ((i * 0.67) % 5.2);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(0.55 + (i % 5) * 0.16);
      dummy.updateMatrix();
      moteMesh.setMatrixAt(i, dummy.matrix);
    }
    moteMesh.instanceMatrix.needsUpdate = true;
    moteMesh.computeBoundingSphere();
    scene.add(moteMesh);

    // ------------------------------------------------------------------
    // 10 Multi-Part Customizable Frames + Floating 3D Parallax Title Planes
    // ------------------------------------------------------------------
    const textureLoader = new THREE.TextureLoader();
    const placeholderCanvas = document.createElement('canvas');
    placeholderCanvas.width = 64;
    placeholderCanvas.height = 64;
    const pCtx = placeholderCanvas.getContext('2d')!;
    const pGrad = pCtx.createLinearGradient(0, 0, 64, 64);
    pGrad.addColorStop(0, '#eeeeea');
    pGrad.addColorStop(1, '#e1e1dc');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 64, 64);
    const placeholderTex = register(new THREE.CanvasTexture(placeholderCanvas));
    placeholderTex.colorSpace = THREE.SRGBColorSpace;

    const frameRigs: FrameRig[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const frameShadowGeo = register(new THREE.PlaneGeometry(3.4, 1.35));
    const unitBoxGeo = register(new THREE.BoxGeometry(1, 1, 1));
    const unitPlaneGeo = register(new THREE.PlaneGeometry(1, 1));
    const titlePlaneGeo = register(new THREE.PlaneGeometry(4.6, 0.99));

    let disposed = false;
    let loadedTextureCount = 0;
    let texturesPainted = false;
    let currentFrameConfig: FrameConfig = stateRef.current.frameConfig ?? DEFAULT_FRAME_CONFIG;
    document.body.dataset.loadedTextures = '0';
    document.body.dataset.sceneReady = 'false';

    function layoutFrameRigDimensions(rig: FrameRig, config: FrameConfig) {
      const matMargin = getMatWidthPreset(config.matWidth).marginMeters;
      const t = rig.brassThickness;
      const outerW = rig.dimsW + matMargin * 2 + t * 2;
      const outerH = rig.dimsH + matMargin * 2 + t * 2;
      const matW = rig.dimsW + matMargin * 2;
      const matH = rig.dimsH + matMargin * 2;
      const railDepth = rig.frameDepth + 0.04;

      rig.backMesh.scale.set(outerW, outerH, rig.frameDepth);
      rig.topRail.scale.set(outerW + 0.02, t, railDepth);
      rig.bottomRail.scale.set(outerW + 0.02, t, railDepth);
      rig.leftRail.scale.set(t, outerH + 0.02, railDepth);
      rig.rightRail.scale.set(t, outerH + 0.02, railDepth);
      rig.matMesh.scale.set(matW, matH, 1);
      rig.filetMesh.scale.set(rig.dimsW + 0.032, rig.dimsH + 0.032, 1);
      rig.haloMesh.scale.set(outerW + 0.14, outerH + 0.14, 1);
      rig.plaqueMesh.scale.set(Math.min(1.85, outerW * 0.62), 0.36, 0.03);
    }

    stateRef.current.photos.forEach((photo, idx) => {
      const dims = computeFrameDimensions(photo.aspectRatio, 2.3);
      const group = new THREE.Group();
      const frameDepth = 0.11;
      const brassThickness = 0.056;

      const backMesh = new THREE.Mesh(unitBoxGeo, walnutMaterial);
      backMesh.castShadow = !isSoftwareGl;
      backMesh.receiveShadow = true;
      group.add(backMesh);

      const topRail = new THREE.Mesh(unitBoxGeo, frameFinishMaterial);
      const bottomRail = new THREE.Mesh(unitBoxGeo, frameFinishMaterial);
      const leftRail = new THREE.Mesh(unitBoxGeo, frameFinishMaterial);
      const rightRail = new THREE.Mesh(unitBoxGeo, frameFinishMaterial);
      group.add(topRail, bottomRail, leftRail, rightRail);

      const matMesh = new THREE.Mesh(unitPlaneGeo, matboardMaterial);
      group.add(matMesh);

      const filetMesh = new THREE.Mesh(unitPlaneGeo, frameFinishMaterial);
      group.add(filetMesh);

      const photoMaterial = register(
        new THREE.MeshStandardMaterial({
          map: placeholderTex,
          emissiveMap: placeholderTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.22,
          color: 0xffffff,
          roughness: 0.8,
          metalness: 0.0,
          envMapIntensity: 0.05,
        })
      );
      const photoGeo = register(new THREE.PlaneGeometry(dims.width, dims.height));
      const photoMesh = new THREE.Mesh(photoGeo, photoMaterial);
      group.add(photoMesh);

      const haloMat = register(
        new THREE.MeshBasicMaterial({
          color: 0x0a0a0a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
      );
      const haloMesh = new THREE.Mesh(unitPlaneGeo, haloMat);
      group.add(haloMesh);

      const plaqueTex = register(
        createPlaqueTexture(photo.index, photo.title, photo.couple, maxAnisotropy)
      );
      const plaqueMat = register(
        new THREE.MeshStandardMaterial({
          map: plaqueTex,
          color: 0xffffff,
          roughness: 0.48,
          metalness: 0.25,
        })
      );
      const plaqueMesh = new THREE.Mesh(unitBoxGeo, plaqueMat);
      group.add(plaqueMesh);

      // Simplified invisible hit box for fast click/tap raycasting
      const hitGeo = register(new THREE.BoxGeometry(dims.width + 0.7, dims.height + 1.0, 0.5));
      const hitMat = register(new THREE.MeshBasicMaterial({ visible: false }));
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.photoIndex = idx;
      hitMesh.position.y = -0.1;
      group.add(hitMesh);
      hitMeshes.push(hitMesh);

      // Floor contact shadow beneath frame
      const shadowMesh = new THREE.Mesh(frameShadowGeo, shadowDiscMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = 0.017;
      scene.add(shadowMesh);

      // Floating 3D Parallax Title Plane positioned in depth behind/above this exhibit
      const titleTex = register(
        createChapterTitleTexture(photo.index, photo.eventType, photo.title, maxAnisotropy)
      );
      const titleMat = register(
        new THREE.MeshBasicMaterial({
          map: titleTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const titleMesh = new THREE.Mesh(titlePlaneGeo, titleMat);
      titleMesh.visible = false;
      scene.add(titleMesh);

      scene.add(group);
      const rig: FrameRig = {
        group,
        backMesh,
        topRail,
        bottomRail,
        leftRail,
        rightRail,
        matMesh,
        filetMesh,
        photoMesh,
        photoMaterial,
        plaqueMesh,
        haloMesh,
        haloMat,
        shadowMesh,
        titleMesh,
        titleMat,
        colorTex: null,
        bwTex: null,
        dimsW: dims.width,
        dimsH: dims.height,
        frameDepth,
        brassThickness,
        index: idx,
      };
      layoutFrameRigDimensions(rig, currentFrameConfig);
      frameRigs.push(rig);

      textureLoader.load(
        photo.imageUrl,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAnisotropy;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          register(tex);
          const bwTex = createMonochromeTexture(tex, maxAnisotropy);
          if (bwTex) register(bwTex);
          rig.colorTex = tex;
          rig.bwTex = bwTex;
          const activeTex = stateRef.current.monochrome && bwTex ? bwTex : tex;
          photoMaterial.map = activeTex;
          photoMaterial.emissiveMap = activeTex;
          photoMaterial.needsUpdate = true;
          loadedTextureCount += 1;
          document.body.dataset.loadedTextures = String(loadedTextureCount);
          if (loadedTextureCount === stateRef.current.photos.length) {
            texturesPainted = false;
          }
          requestRender();
        },
        undefined,
        (err) => {
          console.error(`Failed to load texture ${photo.id}:`, err);
          requestRender();
        }
      );
    });

    // Animation & Pacing State
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimestamp = performance.now();
    let smoothProgress = targetScrollProgressRef.current;
    let lastReportedChapter = -1;
    let hoveredIndex: number | null = null;
    const pointerParallax = { x: 0, y: 0, smoothX: 0, smoothY: 0 };

    const _ndc = new THREE.Vector2();
    const _raycaster = new THREE.Raycaster();
    const _camGoal = new THREE.Vector3();
    const _lookGoal = new THREE.Vector3();

    function applyFrameAssembly(rig: FrameRig, explodeAmt: number) {
      const e = prefersReducedMotion ? 0 : explodeAmt;
      const matMargin = getMatWidthPreset(currentFrameConfig.matWidth).marginMeters;
      const t = rig.brassThickness;
      const outerW = rig.dimsW + matMargin * 2 + t * 2;
      const outerH = rig.dimsH + matMargin * 2 + t * 2;

      rig.backMesh.position.z = -rig.frameDepth * 0.5 - e * 0.95;
      rig.topRail.position.set(0, outerH / 2 - t / 2 + e * 0.42, -0.005 + e * 0.18);
      rig.bottomRail.position.set(0, -(outerH / 2 - t / 2) - e * 0.42, -0.005 + e * 0.18);
      rig.leftRail.position.set(-(outerW / 2 - t / 2) - e * 0.48, 0, -0.005 + e * 0.2);
      rig.rightRail.position.set(outerW / 2 - t / 2 + e * 0.48, 0, -0.005 + e * 0.2);
      rig.matMesh.position.z = 0.008 + e * 0.22;
      rig.filetMesh.position.z = 0.012 + e * 0.36;
      rig.photoMesh.position.z = 0.022 + e * 0.58;
      rig.photoMesh.rotation.z = e * (rig.index % 2 === 0 ? -0.045 : 0.045);
      rig.haloMesh.position.z = -rig.frameDepth - 0.02;
      rig.plaqueMesh.position.set(0, -outerH / 2 - 0.31 - e * 0.48, 0.01 + e * 0.32);
    }

    function updateWorld(progress: number, elapsedSec: number, dt: number): boolean {
      const mobileNow = (container?.clientWidth || window.innerWidth) < 768;
      let keepAnimating = false;

      const chapterIdx = getActiveChapterIndex(progress);
      if (chapterIdx !== lastReportedChapter) {
        lastReportedChapter = chapterIdx;
        document.body.dataset.chapter = String(chapterIdx);
        callbacksRef.current.onActiveChapterChange(chapterIdx);
      }
      document.body.dataset.scrollProgress = progress.toFixed(3);

      // Arrival centerpiece lifts & scales cleanly out before Chapter 01 (1/11 ≈ 0.091)
      const heroFade = 1 - Math.min(1, Math.max(0, (progress - 0.015) / 0.06));
      heroRingsGroup.scale.setScalar(Math.max(0.01, heroFade * 0.82));
      heroRingsGroup.visible = heroFade > 0.02;
      heroFloorShadow.visible = heroFade > 0.02;
      const heroExitLift = (1 - heroFade) * 1.4;
      if (!isSoftwareGl && !prefersReducedMotion) {
        heroRingsGroup.rotation.y = elapsedSec * 0.28 + progress * Math.PI * 2.2;
        heroRingsGroup.position.y = 3.72 + heroExitLift + Math.sin(elapsedSec * 0.9) * 0.05;
        heroCrystalCore.rotation.y = -elapsedSec * 0.5;
        moteMesh.rotation.y = Math.sin(elapsedSec * 0.08) * 0.08;
        keepAnimating = true;
      } else {
        heroRingsGroup.rotation.y = 0.45 + progress * Math.PI * 2.2;
        heroRingsGroup.position.y = 3.72 + heroExitLift;
      }

      // Assemble frames & drive floating 3D parallax chapter title planes
      for (const rig of frameRigs) {
        const fs = evaluateFrameChapterState(rig.index, frameRigs.length, progress, mobileNow);
        rig.group.position.set(fs.position.x, fs.position.y, fs.position.z);
        rig.group.rotation.set(fs.rotationX, fs.rotationY, fs.rotationZ);
        rig.group.scale.setScalar(fs.scale);
        rig.shadowMesh.position.set(fs.position.x, 0.017, fs.position.z);
        rig.shadowMesh.rotation.z = fs.rotationY;
        applyFrameAssembly(rig, fs.explode);

        const targetHalo = hoveredIndex === rig.index ? 0.52 : fs.focusGlow * 0.36;
        rig.haloMat.opacity = targetHalo;
        rig.haloMesh.visible = targetHalo > 0.01;

        const ts = evaluateTitleParallaxState(rig.index, progress, mobileNow);
        rig.titleMesh.position.set(ts.position.x, ts.position.y, ts.position.z);
        rig.titleMesh.scale.setScalar(ts.scale);
        rig.titleMat.opacity = ts.opacity;
        rig.titleMesh.visible = ts.opacity > 0.02;
        rig.titleMesh.lookAt(camera.position.x, ts.position.y, camera.position.z);
      }

      // Rise & rotate interlocking gold rings & crystal prisms per chapter
      for (const sc of sculptures) {
        const ss = evaluateSculptureState(
          sc.chapterCenter,
          sc.basePosition,
          progress,
          sc.seed,
          sc.persistAtFinale
        );
        sc.group.position.set(ss.position.x, ss.position.y, ss.position.z);
        if (sc.lockFacing) {
          sc.group.rotation.set(0, 0, Math.sin(ss.rotationY * 0.15) * 0.06);
        } else {
          sc.group.rotation.set(ss.rotationX, ss.rotationY, ss.rotationZ);
        }
        sc.group.scale.setScalar(ss.scale);
        sc.group.visible = ss.visibility > 0.02;

        if (!isSoftwareGl && !prefersReducedMotion) {
          sc.innerRotators.forEach((obj, i) => {
            obj.rotation.y += dt * (0.28 + i * 0.08) * (i % 2 === 0 ? 1 : -1);
          });
        }
      }

      if (!isSoftwareGl && !prefersReducedMotion) {
        pointerParallax.smoothX = THREE.MathUtils.damp(pointerParallax.smoothX, pointerParallax.x, 5, dt);
        pointerParallax.smoothY = THREE.MathUtils.damp(pointerParallax.smoothY, pointerParallax.y, 5, dt);
      }

      if (stateRef.current.interactionMode === 'scroll') {
        const camState = evaluateScrollCamera(progress, mobileNow);
        const px = isSoftwareGl || prefersReducedMotion ? 0 : pointerParallax.smoothX * 0.36;
        const py = isSoftwareGl || prefersReducedMotion ? 0 : pointerParallax.smoothY * 0.18;

        _camGoal.set(camState.position.x + px, camState.position.y + py, camState.position.z);
        _lookGoal.set(camState.lookAt.x, camState.lookAt.y, camState.lookAt.z);

        camera.position.copy(_camGoal);
        camera.lookAt(_lookGoal);
        controls.target.copy(_lookGoal);

        heroSpotLight.position.set(
          camState.position.x + 1.2,
          camState.position.y + 2.4,
          camState.position.z - 2.6
        );
      }

      return keepAnimating;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
          if (status === gl.UNSIGNALED) {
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
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        const targetP = targetScrollProgressRef.current;
        if (isSoftwareGl || prefersReducedMotion) {
          smoothProgress = targetP;
        } else {
          smoothProgress = THREE.MathUtils.damp(smoothProgress, targetP, 6.2, dt);
        }

        const scrollSettling = Math.abs(smoothProgress - targetP) > 0.0005;
        const ambientAnimating = updateWorld(smoothProgress, now / 1000, dt);

        if (stateRef.current.interactionMode === 'orbit') {
          controls.update();
        }

        renderer.render(scene, camera);

        if (loadedTextureCount === stateRef.current.photos.length && !texturesPainted) {
          texturesPainted = true;
          document.body.dataset.sceneReady = 'true';
        }

        const done = () => {
          renderBusy = false;
          if (renderDirty || scrollSettling || ambientAnimating) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', () => {
      if (stateRef.current.interactionMode === 'orbit') {
        requestRender();
      }
    });

    const setMode = (mode: InteractionMode) => {
      const mobileNow = (container?.clientWidth || window.innerWidth) < 768;
      controls.enabled = mode === 'orbit';
      document.body.dataset.mode = mode;

      if (mode === 'orbit') {
        renderer.domElement.style.cursor = 'grab';
        const camState = evaluateScrollCamera(smoothProgress, mobileNow);
        controls.target.set(camState.lookAt.x, camState.lookAt.y, camState.lookAt.z);
        controls.update();
      } else {
        renderer.domElement.style.cursor = 'default';
      }
      requestRender();
    };

    const setFrameConfig = (config: FrameConfig) => {
      currentFrameConfig = config;
      const finish = getFrameFinishPreset(config.finish);
      frameFinishMaterial.color.set(finish.color);
      frameFinishMaterial.metalness = finish.metalness;
      frameFinishMaterial.roughness = finish.roughness;
      frameFinishMaterial.clearcoat = finish.clearcoat;
      frameFinishMaterial.needsUpdate = true;

      const mat = getMatColorPreset(config.matColor);
      matboardMaterial.color.set(mat.color);
      matboardMaterial.map = mat.useLinenTexture ? matboardTex : null;
      matboardMaterial.needsUpdate = true;

      for (const rig of frameRigs) {
        layoutFrameRigDimensions(rig, config);
      }
      document.body.dataset.frameFinish = config.finish;
      document.body.dataset.matColor = config.matColor;
      document.body.dataset.matWidth = config.matWidth;
      requestRender();
    };

    const setMonochrome = (enabled: boolean) => {
      for (const rig of frameRigs) {
        const nextTex = enabled && rig.bwTex ? rig.bwTex : rig.colorTex;
        if (nextTex) {
          rig.photoMaterial.map = nextTex;
          rig.photoMaterial.emissiveMap = nextTex;
          rig.photoMaterial.needsUpdate = true;
        }
      }
      document.body.dataset.filmMode = enabled ? 'bw' : 'color';
      requestRender();
    };

    const resetOrbit = () => {
      const mobileNow = (container?.clientWidth || window.innerWidth) < 768;
      const camState = evaluateScrollCamera(smoothProgress, mobileNow);
      camera.position.set(camState.position.x, camState.position.y, camState.position.z);
      controls.target.set(camState.lookAt.x, camState.lookAt.y, camState.lookAt.z);
      controls.update();
      requestRender();
    };

    apiRef.current = {
      setMode,
      setFrameConfig,
      setMonochrome,
      notifyScroll: requestRender,
      resetOrbit,
    };

    setFrameConfig(currentFrameConfig);
    setMonochrome(stateRef.current.monochrome);

    const onScroll = () => {
      if (!stateRef.current.useExternalProgress) {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const raw = window.scrollY / maxScroll;
        targetScrollProgressRef.current = Math.max(0, Math.min(1, raw));
      }
      requestRender();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!stateRef.current.useExternalProgress) {
      onScroll();
    }

    let downX = 0;
    let downY = 0;
    let lastHoverCheck = 0;

    const getCanvasNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 8) return;
      if (stateRef.current.interactionMode === 'scroll') return;
      getCanvasNdc(e.clientX, e.clientY);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const photoIdx = hits[0].object.userData.photoIndex as number;
        callbacksRef.current.onSelectPhoto(photoIdx);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerParallax.x = (e.clientX / w) * 2 - 1;
      pointerParallax.y = -((e.clientY / h) * 2 - 1);

      if (stateRef.current.interactionMode === 'orbit') {
        const now = performance.now();
        if (now - lastHoverCheck < 55) return;
        lastHoverCheck = now;
        getCanvasNdc(e.clientX, e.clientY);
        _raycaster.setFromCamera(_ndc, camera);
        const hits = _raycaster.intersectObjects(hitMeshes, false);
        const nextHover = hits.length > 0 ? (hits[0].object.userData.photoIndex as number) : null;
        if (nextHover !== hoveredIndex) {
          hoveredIndex = nextHover;
          renderer.domElement.style.cursor = nextHover !== null ? 'pointer' : 'grab';
          requestRender();
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'r' || e.key === 'R') {
        resetOrbit();
      } else if (e.key === 'o' || e.key === 'O') {
        callbacksRef.current.onToggleMode?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      callbacksRef.current.onWebGLUnavailable();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    document.body.dataset.mode = stateRef.current.interactionMode;
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setMode(interactionMode);
  }, [interactionMode]);

  useEffect(() => {
    apiRef.current?.setFrameConfig(frameConfig);
  }, [frameConfig]);

  useEffect(() => {
    apiRef.current?.setMonochrome(monochrome);
  }, [monochrome]);

  useEffect(() => {
    if (resetOrbitTrigger > 0) {
      apiRef.current?.resetOrbit();
    }
  }, [resetOrbitTrigger]);

  return (
    <div
      ref={mountRef}
      data-testid="gallery-canvas-3d"
      className={`gallery-canvas-container fixed inset-0 h-full w-full ${
        interactionMode === 'orbit' ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none'
      }`}
    />
  );
}
