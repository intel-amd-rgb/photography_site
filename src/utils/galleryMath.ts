export type GalleryLayoutMode = 'rotunda' | 'corridor' | 'cascade';
export type LightingMood = 'gallery' | 'twilight' | 'daylight';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface FramePlacement {
  position: Vec3;
  rotationY: number;
  rotationX: number;
  scale: number;
  width: number;
  height: number;
}

export interface CameraTargetState {
  position: Vec3;
  lookAt: Vec3;
}

export type FrameFinishId = 'brass' | 'champagne' | 'walnut' | 'obsidian';
export type MatColorId = 'linen' | 'ivory' | 'charcoal' | 'noir';
export type MatWidthId = 'flush' | 'classic' | 'wide';
export type CollectionFilter = 'all' | 'Wedding' | 'Engagement' | 'Birthday Party' | 'saved';

export interface FrameConfig {
  finish: FrameFinishId;
  matColor: MatColorId;
  matWidth: MatWidthId;
}

export interface FrameFinishPreset {
  id: FrameFinishId;
  label: string;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  swatchHex: string;
  cssBorder: string;
}

export interface MatColorPreset {
  id: MatColorId;
  label: string;
  color: string;
  swatchHex: string;
  useLinenTexture: boolean;
}

export interface MatWidthPreset {
  id: MatWidthId;
  label: string;
  marginMeters: number;
  cssPaddingPx: number;
}

export const FRAME_FINISH_PRESETS: FrameFinishPreset[] = [
  {
    id: 'obsidian',
    label: 'Jet Black',
    color: '#141414',
    metalness: 0.18,
    roughness: 0.44,
    clearcoat: 0.2,
    swatchHex: '#141414',
    cssBorder: '#141414',
  },
  {
    id: 'champagne',
    label: 'Gallery White',
    color: '#f2f2ef',
    metalness: 0.05,
    roughness: 0.38,
    clearcoat: 0.28,
    swatchHex: '#f2f2ef',
    cssBorder: '#e2e2de',
  },
  {
    id: 'brass',
    label: 'Brushed Silver',
    color: '#b8b8b4',
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.32,
    swatchHex: '#b8b8b4',
    cssBorder: '#a8a8a3',
  },
  {
    id: 'walnut',
    label: 'Smoked Charcoal',
    color: '#3a3a38',
    metalness: 0.12,
    roughness: 0.56,
    clearcoat: 0.16,
    swatchHex: '#3a3a38',
    cssBorder: '#3a3a38',
  },
];

export const MAT_COLOR_PRESETS: MatColorPreset[] = [
  {
    id: 'ivory',
    label: 'Pure White',
    color: '#ffffff',
    swatchHex: '#ffffff',
    useLinenTexture: false,
  },
  {
    id: 'linen',
    label: 'Cotton Rag',
    color: '#f2f2ef',
    swatchHex: '#f2f2ef',
    useLinenTexture: true,
  },
  {
    id: 'charcoal',
    label: 'Slate Ash',
    color: '#3e3e3b',
    swatchHex: '#3e3e3b',
    useLinenTexture: false,
  },
  {
    id: 'noir',
    label: 'Matte Black',
    color: '#111111',
    swatchHex: '#111111',
    useLinenTexture: false,
  },
];

export const MAT_WIDTH_PRESETS: MatWidthPreset[] = [
  { id: 'flush', label: 'Flush', marginMeters: 0.02, cssPaddingPx: 4 },
  { id: 'classic', label: 'Classic', marginMeters: 0.16, cssPaddingPx: 18 },
  { id: 'wide', label: 'Wide', marginMeters: 0.27, cssPaddingPx: 30 },
];

export const DEFAULT_FRAME_CONFIG: FrameConfig = {
  finish: 'obsidian',
  matColor: 'ivory',
  matWidth: 'classic',
};

export function getFrameFinishPreset(id: FrameFinishId): FrameFinishPreset {
  return FRAME_FINISH_PRESETS.find((p) => p.id === id) ?? FRAME_FINISH_PRESETS[0];
}

export function getMatColorPreset(id: MatColorId): MatColorPreset {
  return MAT_COLOR_PRESETS.find((p) => p.id === id) ?? MAT_COLOR_PRESETS[0];
}

export function getMatWidthPreset(id: MatWidthId): MatWidthPreset {
  return MAT_WIDTH_PRESETS.find((p) => p.id === id) ?? MAT_WIDTH_PRESETS[1];
}

export function formatFrameConfigSummary(config: FrameConfig): string {
  const finish = getFrameFinishPreset(config.finish);
  const matColor = getMatColorPreset(config.matColor);
  const matWidth = getMatWidthPreset(config.matWidth);
  return `${finish.label} · ${matColor.label} (${matWidth.label})`;
}

export interface InquiryFormValues {
  name: string;
  email: string;
  date: string;
  location: string;
  eventType: 'Wedding' | 'Engagement' | 'Birthday Party';
  packageType: 'Full Weekend' | 'Wedding Day' | 'Intimate Elopement' | 'Portrait Session' | 'Evening Celebration';
  notes: string;
  framePresetSummary?: string;
}

export interface InquiryRecord extends InquiryFormValues {
  id: string;
  submittedAt: string;
}

export function computeFrameDimensions(aspectRatio: number, baseHeight = 2.55): { width: number; height: number } {
  const safeRatio = Math.max(0.55, Math.min(2.1, aspectRatio));
  if (safeRatio >= 1.55) {
    // Wide panoramic frame stays balanced horizontally
    const width = baseHeight * 1.48;
    return { width: Number(width.toFixed(3)), height: Number((width / safeRatio).toFixed(3)) };
  }
  if (safeRatio < 0.9) {
    // Portrait frame rises slightly taller for authentic gallery rhythm
    const height = baseHeight * 1.06;
    return { width: Number((height * safeRatio).toFixed(3)), height: Number(height.toFixed(3)) };
  }
  const height = baseHeight * 0.95;
  return { width: Number((height * safeRatio).toFixed(3)), height: Number(height.toFixed(3)) };
}

export function computeGalleryPlacements(
  aspectRatios: number[],
  mode: GalleryLayoutMode
): FramePlacement[] {
  const count = aspectRatios.length;
  if (count === 0) return [];

  if (mode === 'rotunda') {
    const radius = 7.4;
    return aspectRatios.map((ratio, i) => {
      const dims = computeFrameDimensions(ratio, 2.38);
      const angle = (i / count) * Math.PI * 2;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;
      // Rotate inward so every frame faces the center of the rotunda
      const rotationY = angle + Math.PI;
      return {
        position: { x: Number(x.toFixed(4)), y: 2.35, z: Number(z.toFixed(4)) },
        rotationY: Number(rotationY.toFixed(4)),
        rotationX: 0,
        scale: 1,
        width: dims.width,
        height: dims.height,
      };
    });
  }

  if (mode === 'corridor') {
    const pairSpacing = 4.8;
    const aisleHalfWidth = 3.9;
    return aspectRatios.map((ratio, i) => {
      const dims = computeFrameDimensions(ratio, 2.3);
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const totalRows = Math.ceil(count / 2);
      const z = (row - (totalRows - 1) / 2) * pairSpacing;
      return {
        position: {
          x: side * aisleHalfWidth,
          y: 2.25,
          z: Number(z.toFixed(4)),
        },
        rotationY: side < 0 ? Math.PI / 2 - 0.16 : -Math.PI / 2 + 0.16,
        rotationX: 0,
        scale: 1,
        width: dims.width,
        height: dims.height,
      };
    });
  }

  // Cascade: sculptural floating gallery arc with subtle depth & elevation rhythm
  const arcSpread = Math.PI * 1.18;
  return aspectRatios.map((ratio, i) => {
    const dims = computeFrameDimensions(ratio, 2.24);
    const t = count === 1 ? 0.5 : i / (count - 1);
    const angle = (t - 0.5) * arcSpread;
    const radius = 5.4 + (i % 2 === 0 ? -0.75 : 0.75);
    const x = Math.sin(angle) * radius;
    const z = -Math.cos(angle) * radius + 1.8;
    const y = 2.0 + Math.sin(t * Math.PI) * 0.9 + (i % 2 === 0 ? -0.2 : 0.25);
    return {
      position: {
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(4)),
        z: Number(z.toFixed(4)),
      },
      rotationY: Number((-angle).toFixed(4)),
      rotationX: Number(((i % 2 === 0 ? -1 : 1) * 0.04).toFixed(4)),
      scale: 0.96,
      width: dims.width,
      height: dims.height,
    };
  });
}

export function computeFocusCameraTarget(
  placement: FramePlacement,
  distance?: number
): CameraTargetState {
  // Forward normal of frame's front face (+Z rotated by rotationY)
  const nx = Math.sin(placement.rotationY);
  const nz = Math.cos(placement.rotationY);
  const autoDist = Math.max(4.4, Math.max(placement.width, placement.height) * 1.65);
  const d = distance ?? autoDist;

  return {
    position: {
      x: Number((placement.position.x + nx * d).toFixed(4)),
      y: Number((placement.position.y + 0.08).toFixed(4)),
      z: Number((placement.position.z + nz * d).toFixed(4)),
    },
    lookAt: {
      x: placement.position.x,
      y: placement.position.y,
      z: placement.position.z,
    },
  };
}

export function computeOverviewCamera(mode: GalleryLayoutMode): CameraTargetState {
  if (mode === 'corridor') {
    return {
      position: { x: 0, y: 2.55, z: 12.6 },
      lookAt: { x: 0, y: 2.15, z: -1.4 },
    };
  }
  if (mode === 'cascade') {
    return {
      position: { x: 0, y: 2.65, z: 9.8 },
      lookAt: { x: 0, y: 2.2, z: -2.4 },
    };
  }
  return {
    position: { x: 0, y: 2.4, z: -4.2 },
    lookAt: { x: 0, y: 2.2, z: 7.4 },
  };
}

export function computeEstablishingCamera(mode: GalleryLayoutMode): CameraTargetState {
  if (mode === 'corridor') {
    return {
      position: { x: 0, y: 2.55, z: 12.6 },
      lookAt: { x: 0, y: 2.15, z: -1.4 },
    };
  }
  if (mode === 'cascade') {
    return {
      position: { x: 0, y: 2.65, z: 9.8 },
      lookAt: { x: 0, y: 2.2, z: -2.4 },
    };
  }
  // Centered spacious vantage showing the central ring sculpture plus the hero print flanked by two full side frames
  return {
    position: { x: -0.45, y: 2.45, z: -4.4 },
    lookAt: { x: 0, y: 2.15, z: 7.4 },
  };
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function toggleFavoriteId(favorites: string[], id: string): string[] {
  return favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
}

export function filterPhotosBySaved<T extends { id: string }>(
  items: T[],
  favorites: string[],
  filter: 'all' | 'saved'
): T[] {
  if (filter === 'saved') {
    return items.filter((item) => favorites.includes(item.id));
  }
  return items;
}

export function filterPhotosByCollection<T extends { id: string; eventType: string }>(
  items: T[],
  favorites: string[],
  filter: CollectionFilter
): T[] {
  if (filter === 'all') return items;
  if (filter === 'saved') return items.filter((item) => favorites.includes(item.id));
  return items.filter((item) => item.eventType === filter);
}

export type ValidationErrors = Partial<Record<keyof InquiryFormValues, string>>;

export function validateInquiryForm(values: InquiryFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your full names.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.date.trim()) {
    errors.date = 'Please select your celebration date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date.trim())) {
    errors.date = 'Please enter a valid date (YYYY-MM-DD).';
  }

  if (!values.location.trim() || values.location.trim().length < 2) {
    errors.location = 'Please enter the city or venue.';
  }

  if (!values.notes.trim() || values.notes.trim().length < 10) {
    errors.notes = 'Share a brief note about your celebration (at least 10 characters).';
  }

  return errors;
}
