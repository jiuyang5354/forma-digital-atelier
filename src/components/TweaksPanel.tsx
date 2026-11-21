import {
  DEFAULT_STUDIO_CONFIG,
  type AccentPresetId,
  type LightingPresetId,
  type SculptureMaterialId,
  type StudioConfig,
} from '../state/studioStore';

interface TweaksPanelProps {
  visible: boolean;
  config: StudioConfig;
  onUpdate: (patch: Partial<StudioConfig>) => void;
  onClose: () => void;
}

const ACCENTS: { id: AccentPresetId; label: string }[] = [
  { id: 'terracotta', label: 'Terracotta' },
  { id: 'slate', label: 'Slate' },
  { id: 'ochre', label: 'Ochre' },
  { id: 'monochrome', label: 'Mono' },
];

const MATERIALS: { id: SculptureMaterialId; label: string }[] = [
  { id: 'titanium', label: 'Titanium' },
  { id: 'ceramic', label: 'Ceramic' },
  { id: 'quartz', label: 'Quartz' },
  { id: 'bronze', label: 'Bronze' },
];

const LIGHTINGS: { id: LightingPresetId; label: string }[] = [
  { id: 'daylight', label: 'Daylight' },
  { id: 'chiaroscuro', label: 'Chiaroscuro' },
  { id: 'warm', label: 'Warm' },
];

export function TweaksPanel({
  visible,
  config,
  onUpdate,
  onClose,
}: TweaksPanelProps) {
  if (!visible) return null;

  return (
    <aside
      id="forma-tweaks-panel"
      className="tweaks-panel"
      aria-label="Live Design System Tweaks"
      data-lenis-prevent
    >
      <div className="tweaks-panel__header">
        <span className="tweaks-panel__title">Tweaks</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="mono-label"
            onClick={() => onUpdate({ ...DEFAULT_STUDIO_CONFIG })}
          >
            Reset
          </button>
          <button type="button" className="mono-label" onClick={onClose}>
            [×]
          </button>
        </div>
      </div>

      <div className="tweaks-group">
        <span className="mono-label">Surface Polarity</span>
        <div className="tweaks-pills">
          <button
            type="button"
            className={`tweaks-pill${config.surface === 'ivory' ? ' is-active' : ''}`}
            onClick={() => onUpdate({ surface: 'ivory' })}
          >
            Ivory Gallery
          </button>
          <button
            type="button"
            className={`tweaks-pill${config.surface === 'obsidian' ? ' is-active' : ''}`}
            onClick={() => onUpdate({ surface: 'obsidian' })}
          >
            Obsidian
          </button>
        </div>
      </div>

      <div className="tweaks-group">
        <span className="mono-label">Accent Register</span>
        <div className="tweaks-pills">
          {ACCENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tweaks-pill${config.accent === item.id ? ' is-active' : ''}`}
              onClick={() => onUpdate({ accent: item.id })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tweaks-group">
        <span className="mono-label">Sculpture Material</span>
        <div className="tweaks-pills">
          {MATERIALS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tweaks-pill${config.material === item.id ? ' is-active' : ''}`}
              onClick={() => onUpdate({ material: item.id })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tweaks-group">
        <span className="mono-label">Lighting Studio</span>
        <div className="tweaks-pills" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          {LIGHTINGS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tweaks-pill${config.lighting === item.id ? ' is-active' : ''}`}
              onClick={() => onUpdate({ lighting: item.id })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tweaks-group">
        <div className="lab-slider-header">
          <label htmlFor="tweaks-morph" className="mono-label">
            Morph Amplitude
          </label>
          <span className="mono-value">{Math.round(config.morphIntensity * 100)}%</span>
        </div>
        <input
          id="tweaks-morph"
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={config.morphIntensity}
          onChange={(e) => onUpdate({ morphIntensity: Number(e.target.value) })}
          className="arch-range"
        />
      </div>

      <div className="tweaks-group" style={{ borderBottom: 'none', paddingBottom: 0 }}>
        <div className="tweaks-toggle-row">
          <span className="mono-label">12-Col Swiss Guides</span>
          <button
            type="button"
            role="switch"
            aria-checked={config.showGrid}
            aria-label="Toggle 12-column Swiss Grid Guides"
            className={`tweaks-switch${config.showGrid ? ' is-on' : ''}`}
            onClick={() => onUpdate({ showGrid: !config.showGrid })}
          />
        </div>

        <div className="tweaks-toggle-row">
          <span className="mono-label">Topographic Contours</span>
          <button
            type="button"
            role="switch"
            aria-checked={config.showContours}
            aria-label="Toggle Topographic Contours"
            className={`tweaks-switch${config.showContours ? ' is-on' : ''}`}
            onClick={() => onUpdate({ showContours: !config.showContours })}
          />
        </div>

        <div className="tweaks-toggle-row">
          <span className="mono-label">Reduced Motion</span>
          <button
            type="button"
            role="switch"
            aria-checked={config.reducedMotion}
            aria-label="Toggle Reduced Motion"
            className={`tweaks-switch${config.reducedMotion ? ' is-on' : ''}`}
            onClick={() => onUpdate({ reducedMotion: !config.reducedMotion })}
          />
        </div>
      </div>
    </aside>
  );
}
