export type ViewPresetId = 'assembled' | 'exploded' | 'mask' | 'lut';
export type FinishId = 'sapphire' | 'frosted' | 'amber' | 'obsidian';

export interface LayerSpec {
  id: string;
  index: number;
  name: string;
  blendMode: string;
  opacityPct: number;
  role: string;
  tintHex: string;
}

export interface ViewPreset {
  id: ViewPresetId;
  label: string;
  explosion: number;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  focusLayerIndex: number | null;
}

export interface FinishPreset {
  id: FinishId;
  label: string;
  swatchHex: string;
  glassTintHex: number;
  edgeGlowHex: number;
  roughness: number;
  rimLightHex: number;
}

export const LAYER_SPECS: LayerSpec[] = [
  {
    id: 'base-canvas',
    index: 0,
    name: '01. Base Canvas',
    blendMode: 'Normal',
    opacityPct: 100,
    role: '16-bit RAW photographic plate with full tonal latitude.',
    tintHex: '#38BDF8',
  },
  {
    id: 'luminance-mask',
    index: 1,
    name: '02. Sky & Alpha Mask',
    blendMode: 'Mask',
    opacityPct: 88,
    role: 'Sub-pixel lasso & feathered luminance isolation plane.',
    tintHex: '#818CF8',
  },
  {
    id: 'color-curves',
    index: 2,
    name: '03. Tone Curve LUT',
    blendMode: 'Soft Light',
    opacityPct: 76,
    role: 'Non-destructive RGB spline grading and split-tone contrast.',
    tintHex: '#F59E0B',
  },
  {
    id: 'specular-shadow',
    index: 3,
    name: '04. Rim & Reflection',
    blendMode: 'Screen',
    opacityPct: 64,
    role: 'Directional ground shadow and brushed specular highlights.',
    tintHex: '#2DD4BF',
  },
  {
    id: 'optical-glass',
    index: 4,
    name: '05. Frosted Optics',
    blendMode: 'Overlay',
    opacityPct: 45,
    role: 'Anamorphic glass bloom, clarity, and edge vignette optics.',
    tintHex: '#E2E8F0',
  },
];

export const VIEW_PRESETS: ViewPreset[] = [
  {
    id: 'assembled',
    label: 'Assembled',
    explosion: 0.18,
    cameraPos: [3.2, 1.35, 6.4],
    lookAt: [0.55, 0.1, 0],
    focusLayerIndex: null,
  },
  {
    id: 'exploded',
    label: 'Exploded',
    explosion: 1.0,
    cameraPos: [4.6, 1.85, 6.9],
    lookAt: [0.35, 0.1, 0],
    focusLayerIndex: null,
  },
  {
    id: 'mask',
    label: 'Mask View',
    explosion: 0.65,
    cameraPos: [-3.1, 1.4, 6.2],
    lookAt: [0.3, 0.15, 0],
    focusLayerIndex: 1,
  },
  {
    id: 'lut',
    label: 'Color LUT',
    explosion: 0.72,
    cameraPos: [2.4, 2.55, 5.8],
    lookAt: [0.4, 0.15, 0],
    focusLayerIndex: 2,
  },
];

export const FINISH_PRESETS: FinishPreset[] = [
  {
    id: 'sapphire',
    label: 'Sapphire Glass',
    swatchHex: '#38BDF8',
    glassTintHex: 0x9bd6ff,
    edgeGlowHex: 0x38bdf8,
    roughness: 0.08,
    rimLightHex: 0x38bdf8,
  },
  {
    id: 'frosted',
    label: 'Frosted Acrylic',
    swatchHex: '#CBD5E1',
    glassTintHex: 0xe2e8f0,
    edgeGlowHex: 0x94a3b8,
    roughness: 0.28,
    rimLightHex: 0x60a5fa,
  },
  {
    id: 'amber',
    label: 'Amber Grade',
    swatchHex: '#F59E0B',
    glassTintHex: 0xfcd34d,
    edgeGlowHex: 0xf59e0b,
    roughness: 0.12,
    rimLightHex: 0xf59e0b,
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    swatchHex: '#475569',
    glassTintHex: 0x334155,
    edgeGlowHex: 0x64748b,
    roughness: 0.18,
    rimLightHex: 0x38bdf8,
  },
];

export interface LayerOffset {
  z: number;
  y: number;
  x: number;
  scale: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeLayerOffsets(
  explosion: number,
  activeLayerIndex: number | null,
  layerCount = LAYER_SPECS.length
): LayerOffset[] {
  const safeExplosion = clamp01(explosion);
  const centerIndex = (layerCount - 1) / 2;
  const baseSpacing = 0.11;
  const maxExpandedSpacing = 0.68;
  const spacing = baseSpacing + safeExplosion * (maxExpandedSpacing - baseSpacing);

  return Array.from({ length: layerCount }, (_, idx) => {
    const rel = idx - centerIndex;
    const isActive = activeLayerIndex === idx;
    const z = rel * spacing + (isActive ? 0.14 : 0);
    const y = rel * safeExplosion * 0.07 + (isActive ? 0.14 : 0);
    const x = isActive ? -0.12 : 0;
    const scale = isActive ? 1.035 : 1.0;
    return { x, y, z, scale };
  });
}

export function getViewPreset(id: ViewPresetId): ViewPreset {
  return VIEW_PRESETS.find((p) => p.id === id) ?? VIEW_PRESETS[0];
}

export function getFinishPreset(id: FinishId): FinishPreset {
  return FINISH_PRESETS.find((f) => f.id === id) ?? FINISH_PRESETS[0];
}
