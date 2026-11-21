export type SurfaceMode = 'ivory' | 'obsidian';

export type SculptureMaterialId = 'titanium' | 'ceramic' | 'quartz' | 'bronze';

export type LightingPresetId = 'daylight' | 'chiaroscuro' | 'warm';

export type TopologyPresetId = 'ribbon' | 'manifold' | 'deconstructed';

export type AccentPresetId = 'terracotta' | 'slate' | 'ochre' | 'monochrome';

export interface StudioConfig {
  surface: SurfaceMode;
  material: SculptureMaterialId;
  lighting: LightingPresetId;
  topology: TopologyPresetId;
  accent: AccentPresetId;
  showGrid: boolean;
  showContours: boolean;
  morphIntensity: number; // 0..1
  explodeManual: number; // 0..1 (used in Digital Sculpture lab)
  reducedMotion: boolean;
}

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  surface: 'ivory',
  material: 'titanium',
  lighting: 'daylight',
  topology: 'ribbon',
  accent: 'terracotta',
  showGrid: false,
  showContours: false,
  morphIntensity: 0.42,
  explodeManual: 0.0,
  reducedMotion: false,
};

export interface SculptureTelemetry {
  vertexCount: number;
  triangleCount: number;
  rotX: number;
  rotY: number;
  fov: number;
  explode: number;
  morph: number;
  chapterIndex: number;
  chapterName: string;
  fps: number;
}

/**
 * High-frequency mutable runtime store updated inside rAF / Lenis / R3F useFrame
 * without causing React reconciler churn at 60fps.
 */
export interface StudioRuntimeState {
  scrollProgress: number; // 0..1 normalized page progress
  scrollVelocity: number;
  chapterProgress: {
    hero: number;
    manifesto: number;
    works: number;
    sculpture: number;
    process: number;
    contact: number;
  };
  activeChapter: number; // 1..6
  pointerX: number; // -1..1
  pointerY: number; // -1..1
  pointerSmoothedX: number;
  pointerSmoothedY: number;
  isDragging: boolean;
  dragYaw: number;
  dragPitch: number;
  dragYawTarget: number;
  dragPitchTarget: number;
  hoveredWorkIndex: number; // -1 when none
  activeProcessPhase: number; // 0..3
  telemetry: SculptureTelemetry;
}

export const studioRuntime: StudioRuntimeState = {
  scrollProgress: 0,
  scrollVelocity: 0,
  chapterProgress: {
    hero: 0,
    manifesto: 0,
    works: 0,
    sculpture: 0,
    process: 0,
    contact: 0,
  },
  activeChapter: 1,
  pointerX: 0,
  pointerY: 0,
  pointerSmoothedX: 0,
  pointerSmoothedY: 0,
  isDragging: false,
  dragYaw: 0,
  dragPitch: 0,
  dragYawTarget: 0,
  dragPitchTarget: 0,
  hoveredWorkIndex: -1,
  activeProcessPhase: 0,
  telemetry: {
    vertexCount: 0,
    triangleCount: 0,
    rotX: 0,
    rotY: 0,
    fov: 34,
    explode: 0,
    morph: 0.42,
    chapterIndex: 1,
    chapterName: 'HERO',
    fps: 60,
  },
};
