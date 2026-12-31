export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ChapterDefinition {
  id: string;
  index: string;
  kind: 'intro' | 'photo' | 'finale';
  photoIndex: number | null;
  start: number;
  center: number;
  end: number;
  side: 'center' | 'left' | 'right';
}

export interface FrameChapterState {
  position: Vec3;
  rotationY: number;
  rotationX: number;
  rotationZ: number;
  scale: number;
  /** 0 = cleanly assembled museum frame, 1 = dramatically exploded 3D layers */
  explode: number;
  /** 0 = hidden/tucked away, 1 = crisp visible focal presence */
  visibility: number;
  /** Highlight intensity for active chapter focus */
  focusGlow: number;
}

export interface SculptureChapterState {
  position: Vec3;
  rotationY: number;
  rotationX: number;
  rotationZ: number;
  scale: number;
  visibility: number;
}

export interface ParallaxTitleState {
  position: Vec3;
  opacity: number;
  scale: number;
}

export interface CameraKeyframe {
  progress: number;
  position: Vec3;
  lookAt: Vec3;
}

export interface EvaluatedCamera {
  position: Vec3;
  lookAt: Vec3;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

/** Number of celebration photo chapters between Arrival (00) and Finale (11). */
export const PHOTO_CHAPTER_COUNT = 10;
export const TOTAL_SCROLL_CHAPTERS = PHOTO_CHAPTER_COUNT + 2; // 12 uniform 100dvh chapters
const MAX_STEP_INDEX = TOTAL_SCROLL_CHAPTERS - 1; // 11
const HALF_STEP = 1 / (MAX_STEP_INDEX * 2); // 1/22
const FINALE_CENTER_Z = -108.0;

/**
 * 12 uniform 100dvh scroll chapters covering Arrival (0/11), 6 Weddings + 2 Engagements
 * + 2 Birthday Parties (1/11..10/11), and the Finale crown (11/11 = 1.0).
 */
export const SCROLL_CHAPTERS: ChapterDefinition[] = (() => {
  const list: ChapterDefinition[] = [
    {
      id: 'intro',
      index: '00',
      kind: 'intro',
      photoIndex: null,
      start: 0.0,
      center: 0.0,
      end: HALF_STEP,
      side: 'center',
    },
  ];

  for (let i = 0; i < PHOTO_CHAPTER_COUNT; i++) {
    const step = i + 1;
    const center = step / MAX_STEP_INDEX;
    list.push({
      id: `chapter-${String(step).padStart(2, '0')}`,
      index: String(step).padStart(2, '0'),
      kind: 'photo',
      photoIndex: i,
      start: center - HALF_STEP,
      center,
      end: center + HALF_STEP,
      side: i % 2 === 0 ? 'left' : 'right',
    });
  }

  list.push({
    id: 'finale',
    index: String(MAX_STEP_INDEX).padStart(2, '0'),
    kind: 'finale',
    photoIndex: null,
    start: 1.0 - HALF_STEP,
    center: 1.0,
    end: 1.0,
    side: 'center',
  });

  return list;
})();

/** Canonical stage anchors for each of the 10 celebration photo chapters (-2m to -92m Z). */
export const PHOTO_STAGE_ANCHORS: Vec3[] = Array.from({ length: PHOTO_CHAPTER_COUNT }, (_, i) => ({
  x: i % 2 === 0 ? 1.38 : -1.38,
  y: i % 3 === 1 ? 2.28 : 2.22,
  z: -2.0 - i * 10.0,
}));

const CAMERA_KEYFRAMES: CameraKeyframe[] = (() => {
  const frames: CameraKeyframe[] = [
    { progress: 0.0, position: { x: 0, y: 2.35, z: 7.8 }, lookAt: { x: 0, y: 2.08, z: -1.6 } },
    { progress: HALF_STEP, position: { x: -0.25, y: 2.32, z: 5.1 }, lookAt: { x: 0.35, y: 2.2, z: -2.0 } },
  ];

  for (let i = 0; i < PHOTO_CHAPTER_COUNT; i++) {
    const anchor = PHOTO_STAGE_ANCHORS[i];
    const sideSign = anchor.x >= 0 ? 1 : -1;
    const isWide = i === 2 || i === 9;
    frames.push({
      progress: (i + 1) / MAX_STEP_INDEX,
      position: {
        x: -sideSign * (isWide ? 0.84 : 0.74),
        y: anchor.y + 0.12,
        z: anchor.z + (isWide ? 6.45 : 5.75),
      },
      lookAt: {
        x: sideSign * 0.74,
        y: anchor.y + 0.22,
        z: anchor.z,
      },
    });
  }

  frames.push({
    progress: 0.968,
    position: { x: 0, y: 2.75, z: -90.4 },
    lookAt: { x: 0, y: 2.55, z: FINALE_CENTER_Z },
  });
  frames.push({
    progress: 1.0,
    position: { x: 0, y: 2.75, z: -89.8 },
    lookAt: { x: 0, y: 2.55, z: FINALE_CENTER_Z },
  });

  return frames;
})();

export function evaluateScrollCamera(progress: number, isMobile = false): EvaluatedCamera {
  const p = clamp01(progress);

  let lower = CAMERA_KEYFRAMES[0];
  let upper = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];

  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const a = CAMERA_KEYFRAMES[i];
    const b = CAMERA_KEYFRAMES[i + 1];
    if (p >= a.progress && p <= b.progress) {
      lower = a;
      upper = b;
      break;
    }
  }

  const localT = smoothstep(lower.progress, upper.progress, p);
  const pos = lerpVec3(lower.position, upper.position, localT);
  const look = lerpVec3(lower.lookAt, upper.lookAt, localT);

  // On tall portrait mobile viewports, step back and frame sculptures above the bottom card
  if (isMobile) {
    pos.x *= 0.25;
    pos.z += 2.45;
    pos.y += 0.2;
    look.x *= 0.25;
    look.y -= 0.18;
  }

  return { position: pos, lookAt: look };
}

export function getActiveChapterIndex(progress: number): number {
  const p = clamp01(progress);
  for (let i = 0; i < SCROLL_CHAPTERS.length; i++) {
    const ch = SCROLL_CHAPTERS[i];
    if (p >= ch.start && p <= ch.end) {
      return i;
    }
  }
  return p >= 1 ? SCROLL_CHAPTERS.length - 1 : 0;
}

/**
 * Arranges all celebration frames in a grand, non-overlapping tiered amphitheater crown
 * around (-108m Z) behind the interlocking gold rings centerpiece at the Finale chapter.
 */
export function getFinaleFramePose(
  index: number,
  count: number
): { position: Vec3; rotationY: number; scale: number } {
  if (count <= 6) {
    const t = count <= 1 ? 0.5 : index / (count - 1);
    const angle = (t - 0.5) * Math.PI * 0.84;
    const radius = 7.2;
    return {
      position: {
        x: Number((Math.sin(angle) * radius).toFixed(4)),
        y: Number((3.05 + Math.sin(t * Math.PI) * 0.72).toFixed(4)),
        z: Number((FINALE_CENTER_Z - Math.cos(angle) * 3.4 + 2.8).toFixed(4)),
      },
      rotationY: Number((-angle * 0.84).toFixed(4)),
      scale: 0.66,
    };
  }

  // Symmetric 2-tier museum amphitheater (6 lower, 4 upper) leaving a wide center showcase for the rings
  const lowerAngles = [-0.47, -0.31, -0.165, 0.165, 0.31, 0.47];
  const upperAngles = [-0.39, -0.215, 0.215, 0.39];
  const isUpper = index >= 6;
  const rawAngle = isUpper ? upperAngles[index - 6] : lowerAngles[index];
  const angle = (rawAngle ?? 0) * Math.PI;
  const radius = isUpper ? 9.4 : 10.2;
  const y = isUpper ? 4.65 + Math.cos(angle) * 0.25 : 2.15 + Math.cos(angle) * 0.2;
  const zOffset = isUpper ? -2.8 : 0.4;

  return {
    position: {
      x: Number((Math.sin(angle) * radius).toFixed(4)),
      y: Number(y.toFixed(4)),
      z: Number((FINALE_CENTER_Z - Math.cos(angle) * 2.5 + zOffset).toFixed(4)),
    },
    rotationY: Number((-angle * 0.72).toFixed(4)),
    scale: isUpper ? 0.56 : 0.56,
  };
}

/**
 * Computes exact position, orientation, layer-explosion factor, and visibility
 * for one multi-part frame at any scroll progress (0..1).
 * 100% deterministic & reversible when scrolling up or down.
 */
export function evaluateFrameChapterState(
  frameIndex: number,
  totalFrames: number,
  progress: number,
  isMobile = false
): FrameChapterState {
  const p = clamp01(progress);
  const chapter = SCROLL_CHAPTERS[frameIndex + 1];
  const anchor = PHOTO_STAGE_ANCHORS[frameIndex] ?? { x: 0, y: 2.25, z: -2 - frameIndex * 10 };

  const sideSign = anchor.x >= 0 ? 1 : -1;
  const restX = isMobile ? 0 : anchor.x;
  const restY = isMobile ? 2.65 : anchor.y;
  const restZ = anchor.z;
  const baseRotY = isMobile ? -sideSign * 0.05 : -sideSign * 0.22;

  const enterT = smoothstep(chapter.start - 0.048, chapter.center - 0.01, p);
  const introVisibility = frameIndex === 0 ? 0.85 : 0.26;
  const visibility = lerp(introVisibility, 1, enterT);

  const assembleT = smoothstep(chapter.start - 0.042, chapter.center - 0.008, p);
  const explode = 1 - assembleT;

  const exitDriftT = smoothstep(chapter.center + 0.025, chapter.end + 0.05, p);
  const x = lerp(restX + sideSign * 2.1, restX, enterT) + sideSign * exitDriftT * 1.15;
  const y = lerp(restY - 0.75, restY, enterT) + exitDriftT * 0.18;
  const z = lerp(restZ - 2.2, restZ, enterT);
  const rotationY = lerp(baseRotY - sideSign * 0.38, baseRotY, enterT) + sideSign * exitDriftT * 0.14;
  const rotationX = lerp(0.12, 0, enterT);
  const rotationZ = lerp(-sideSign * 0.05, 0, enterT);
  const scale = lerp(0.76, isMobile ? 0.78 : 1.0, enterT);

  const halfWidth = (chapter.end - chapter.start) * 0.68;
  const distFromCenter = Math.abs(p - chapter.center);
  const focusGlow = Math.max(0, 1 - distFromCenter / halfWidth);

  const finaleT = smoothstep(0.925, 0.992, p);
  if (finaleT > 0.001) {
    const finalePose = getFinaleFramePose(frameIndex, totalFrames);
    return {
      position: lerpVec3({ x, y, z }, finalePose.position, finaleT),
      rotationY: lerp(rotationY, finalePose.rotationY, finaleT),
      rotationX: lerp(rotationX, 0, finaleT),
      rotationZ: lerp(rotationZ, 0, finaleT),
      scale: lerp(scale, isMobile ? 0.44 : finalePose.scale, finaleT),
      explode: lerp(explode, 0, finaleT),
      visibility: lerp(visibility, 1, finaleT),
      focusGlow: lerp(focusGlow, 0.36, finaleT),
    };
  }

  return {
    position: {
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      z: Number(z.toFixed(4)),
    },
    rotationY: Number(rotationY.toFixed(4)),
    rotationX: Number(rotationX.toFixed(4)),
    rotationZ: Number(rotationZ.toFixed(4)),
    scale: Number(scale.toFixed(4)),
    explode: Number(explode.toFixed(4)),
    visibility: Number(visibility.toFixed(4)),
    focusGlow: Number(focusGlow.toFixed(4)),
  };
}

/**
 * Evaluates a rising/rotating gold ring sculpture or faceted crystal prism group
 * anchored to a specific scroll chapter progress window.
 */
export function evaluateSculptureState(
  chapterCenter: number,
  basePosition: Vec3,
  progress: number,
  seed: number,
  persistAtFinale = false
): SculptureChapterState {
  const p = clamp01(progress);
  const enterT = smoothstep(chapterCenter - 0.1, chapterCenter - 0.008, p);
  const finaleT = persistAtFinale ? 0 : smoothstep(0.925, 0.992, p);

  const riseOffset = lerp(-2.6, 0, enterT);
  const scale = lerp(0.18, 1.0, enterT) * (1 - finaleT * 0.25);
  const spinBase = (p - chapterCenter) * Math.PI * 2.8 + seed * 1.1;

  return {
    position: {
      x: Number(basePosition.x.toFixed(4)),
      y: Number((basePosition.y + riseOffset).toFixed(4)),
      z: Number(basePosition.z.toFixed(4)),
    },
    rotationY: Number(spinBase.toFixed(4)),
    rotationX: Number((Math.sin(seed + p * 9.0) * 0.22).toFixed(4)),
    rotationZ: Number((Math.cos(seed * 1.7 + p * 7.0) * 0.18).toFixed(4)),
    scale: Number(Math.max(0.05, scale).toFixed(4)),
    visibility: Number(clamp01(enterT * (1 - finaleT * 0.55)).toFixed(4)),
  };
}

/**
 * Computes floating 3D parallax title plane position, opacity, and subtle scale
 * hovering at a deeper Z offset behind/above each chapter's assembling frame.
 */
export function evaluateTitleParallaxState(
  frameIndex: number,
  progress: number,
  isMobile = false
): ParallaxTitleState {
  const p = clamp01(progress);
  const chapter = SCROLL_CHAPTERS[frameIndex + 1];
  const anchor = PHOTO_STAGE_ANCHORS[frameIndex] ?? { x: 0, y: 2.25, z: -2 - frameIndex * 10 };

  const delta = p - chapter.center; // negative while approaching, 0 at lock, positive while exiting
  const normalizedDist = Math.abs(delta) / (HALF_STEP * 1.65);
  const opacity = clamp01(1 - smoothstep(0.32, 1.0, normalizedDist));

  // Hide cleanly during finale crown
  const finaleFade = 1 - smoothstep(0.91, 0.96, p);
  const sideSign = anchor.x >= 0 ? 1 : -1;

  const x = (isMobile ? 0 : anchor.x) + delta * (sideSign * -6.5);
  const y = (isMobile ? 4.85 : anchor.y + 2.38) + Math.abs(delta) * 1.6;
  const z = anchor.z - 1.45; // suspended deeper behind frame for true perspective parallax

  return {
    position: {
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      z: Number(z.toFixed(4)),
    },
    opacity: Number((opacity * finaleFade * 0.92).toFixed(4)),
    scale: Number((isMobile ? 0.78 : 1.0 + (1 - opacity) * 0.06).toFixed(4)),
  };
}

export function getChapterScrollProgress(chapterIndex: number): number {
  const safe = Math.max(0, Math.min(SCROLL_CHAPTERS.length - 1, chapterIndex));
  return SCROLL_CHAPTERS[safe].center;
}
