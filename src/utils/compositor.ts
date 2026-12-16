export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay';
export type PlatformId = 'android' | 'chromeos' | 'windows';

export interface StudioLayer {
  id: string;
  name: string;
  subtitle: string;
  visible: boolean;
  opacity: number; // 0 to 100
  blendMode: BlendMode;
}

export interface StudioAdjustments {
  exposure: number; // 70 to 140 (%)
  contrast: number; // 75 to 145 (%)
  glassBlur: number; // 0 to 28 (px)
  saturation: number; // 60 to 150 (%)
}

export const INITIAL_STUDIO_LAYERS: StudioLayer[] = [
  {
    id: 'layer-sky',
    name: 'Atmospheric Sky Mask',
    subtitle: 'Gradient Luminance',
    visible: true,
    opacity: 68,
    blendMode: 'screen',
  },
  {
    id: 'layer-lut',
    name: 'Amber Film LUT',
    subtitle: '3D Split-Tone Grade',
    visible: true,
    opacity: 52,
    blendMode: 'overlay',
  },
  {
    id: 'layer-glass',
    name: 'Frosted Glass Frame',
    subtitle: 'Optical Diffusion',
    visible: true,
    opacity: 84,
    blendMode: 'normal',
  },
  {
    id: 'layer-vignette',
    name: 'Optical Vignette',
    subtitle: 'Edge Falloff',
    visible: true,
    opacity: 45,
    blendMode: 'multiply',
  },
];

export const DEFAULT_ADJUSTMENTS: StudioAdjustments = {
  exposure: 104,
  contrast: 108,
  glassBlur: 16,
  saturation: 110,
};

export function computeCompositeFilterCss(adjustments: StudioAdjustments): string {
  const b = Math.max(50, Math.min(180, adjustments.exposure));
  const c = Math.max(50, Math.min(180, adjustments.contrast));
  const s = Math.max(0, Math.min(200, adjustments.saturation));
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
}

export function clampOpacity(value: number): number {
  if (!Number.isFinite(value)) return 100;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateDownloadRequest(
  email: string,
  platform: PlatformId
): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Enter an email address to receive your download link.',
    };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return {
      valid: false,
      error: 'Enter a valid email address (for example, name@domain.com).',
    };
  }
  if (!['android', 'chromeos', 'windows'].includes(platform)) {
    return {
      valid: false,
      error: 'Choose a supported target device platform.',
    };
  }
  return { valid: true };
}
