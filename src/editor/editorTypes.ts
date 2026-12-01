export type BezelShape = 'rounded-rect' | 'circle';

export interface PreviewPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  bezelShape: BezelShape;
  /** Always false until verified against exact hardware documentation */
  isVerifiedHardwareSpec: false;
}

export const PREVIEW_PRESETS: PreviewPreset[] = [
  {
    id: 'rect-368x448',
    label: 'Rectangular Preview (368×448, unverified)',
    width: 368,
    height: 448,
    bezelShape: 'rounded-rect',
    isVerifiedHardwareSpec: false,
  },
  {
    id: 'rect-240x280',
    label: 'Compact Rect Preview (240×280, unverified)',
    width: 240,
    height: 280,
    bezelShape: 'rounded-rect',
    isVerifiedHardwareSpec: false,
  },
  {
    id: 'round-466x466',
    label: 'Round Preview (466×466, unverified)',
    width: 466,
    height: 466,
    bezelShape: 'circle',
    isVerifiedHardwareSpec: false,
  },
];

export interface ImageLayer {
  dataUrl: string;
  fileName: string;
  naturalWidth: number;
  naturalHeight: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
}

export interface ColorOverlay {
  enabled: boolean;
  color: string;
  opacity: number;
}

export type OverlayType = 'time' | 'date' | 'text' | 'shape';
export type TextAlignMode = 'left' | 'center' | 'right';
export type ShapeKind = 'rect' | 'circle' | 'ring';

export interface BaseOverlay {
  id: string;
  type: OverlayType;
  label: string;
  x: number;
  y: number;
  visible: boolean;
  color: string;
  opacity: number;
}

export interface TimeOverlay extends BaseOverlay {
  type: 'time';
  format: '24h' | '12h';
  fontSize: number;
  fontWeight: '400' | '600' | '700';
  align: TextAlignMode;
}

export interface DateOverlay extends BaseOverlay {
  type: 'date';
  format: 'MMM DD' | 'DD/MM' | 'DDD, MMM D';
  fontSize: number;
  fontWeight: '400' | '600' | '700';
  align: TextAlignMode;
}

export interface TextOverlay extends BaseOverlay {
  type: 'text';
  content: string;
  fontSize: number;
  fontWeight: '400' | '600' | '700';
  align: TextAlignMode;
}

export interface ShapeOverlay extends BaseOverlay {
  type: 'shape';
  shapeKind: ShapeKind;
  width: number;
  height: number;
  strokeWidth: number;
  filled: boolean;
}

export type OverlayElement = TimeOverlay | DateOverlay | TextOverlay | ShapeOverlay;

export interface WatchFaceDocument {
  version: 1;
  name: string;
  presetId: string;
  width: number;
  height: number;
  bezelShape: BezelShape;
  backgroundColor: string;
  backgroundImage: ImageLayer | null;
  colorOverlay: ColorOverlay;
  overlays: OverlayElement[];
}

export function createDefaultDocument(preset: PreviewPreset = PREVIEW_PRESETS[0]): WatchFaceDocument {
  return {
    version: 1,
    name: 'My Noise Watch Face',
    presetId: preset.id,
    width: preset.width,
    height: preset.height,
    bezelShape: preset.bezelShape,
    backgroundColor: '#0f172a',
    backgroundImage: null,
    colorOverlay: {
      enabled: false,
      color: '#000000',
      opacity: 0.25,
    },
    overlays: [
      {
        id: 'time-1',
        type: 'time',
        label: 'Time',
        x: Math.round(preset.width / 2),
        y: Math.round(preset.height * 0.34),
        visible: true,
        color: '#f8fafc',
        opacity: 1,
        format: '24h',
        fontSize: 64,
        fontWeight: '700',
        align: 'center',
      },
      {
        id: 'date-1',
        type: 'date',
        label: 'Date',
        x: Math.round(preset.width / 2),
        y: Math.round(preset.height * 0.48),
        visible: true,
        color: '#94a3b8',
        opacity: 1,
        format: 'DDD, MMM D',
        fontSize: 20,
        fontWeight: '600',
        align: 'center',
      },
    ],
  };
}
