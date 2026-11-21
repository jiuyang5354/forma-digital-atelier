import { useEffect, useState } from 'react';
import {
  LIGHTING_OPTIONS,
  MATERIAL_OPTIONS,
  TOPOLOGY_OPTIONS,
} from '../data/studioData';
import { useSculptureDrag } from '../hooks/useSculptureDrag';
import { studioRuntime, type StudioConfig } from '../state/studioStore';

interface DigitalSculptureSectionProps {
  config: StudioConfig;
  onUpdateConfig: (patch: Partial<StudioConfig>) => void;
}

export function DigitalSculptureSection({
  config,
  onUpdateConfig,
}: DigitalSculptureSectionProps) {
  const dragHandlers = useSculptureDrag({ unlimitedYaw: true, sensitivity: 0.0085 });
  const [telemetry, setTelemetry] = useState(() => ({ ...studioRuntime.telemetry }));

  useEffect(() => {
    const id = window.setInterval(() => {
      setTelemetry({ ...studioRuntime.telemetry });
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  const resetOrbit = () => {
    studioRuntime.dragYawTarget = 0;
    studioRuntime.dragPitchTarget = 0;
    onUpdateConfig({
      topology: 'ribbon',
      explodeManual: 0,
      morphIntensity: 0.42,
    });
  };

  return (
    <section
      id="sculpture"
      className="sculpture-section"
      aria-labelledby="sculpture-heading"
    >
      <div className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div className="section-header-bar">
          <div className="section-header-bar__index">
            <span className="section-header-bar__dot" aria-hidden="true" />
            <span className="mono-label">04 / 06</span>
          </div>
          <div className="section-header-bar__title">
            <span className="mono-label">DIGITAL SCULPTURE LABORATORY</span>
          </div>
          <div className="section-header-bar__meta">
            <span className="mono-label">REAL-TIME PBR + GLSL BUFFERGEOMETRY</span>
          </div>
        </div>

        <div className="sculpture-lab-layout">
          {/* Left Perimeter Control Column: Material & Studio Lighting */}
          <div className="sculpture-lab-left">
            <div className="lab-panel" style={{ borderTopColor: 'var(--line)' }}>
              <h2
                id="sculpture-heading"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.75rem, 2.8vw, 2.55rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.05,
                }}
              >
                Monolith No. 04
              </h2>
              <p
                style={{
                  marginTop: '10px',
                  fontSize: '14px',
                  color: 'var(--ink-secondary)',
                }}
              >
                Constructed procedurally via rotation-minimizing Bishop frames,
                fluted cosine harmonics, and custom GLSL anisotropic shaders.
              </p>
            </div>

            <div className="lab-panel">
              <div className="lab-panel__title">
                <span className="mono-label">PHYSICAL MATERIAL</span>
                <span className="mono-label">PBR / GLSL</span>
              </div>
              <div className="lab-option-list" role="radiogroup" aria-label="Sculpture Material">
                {MATERIAL_OPTIONS.map((item) => {
                  const active = config.material === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`lab-option-btn${active ? ' is-active' : ''}`}
                      onClick={() => onUpdateConfig({ material: item.id })}
                      data-cursor="MAT"
                    >
                      <span className="lab-option-btn__row">
                        <span>{item.label}</span>
                        <span className="mono-label lab-option-btn__code">{item.code}</span>
                      </span>
                      <span className="lab-option-btn__spec">{item.spec}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lab-panel">
              <div className="lab-panel__title">
                <span className="mono-label">STUDIO LIGHTING RIG</span>
                <span className="mono-label">HDRI SOFTBOX</span>
              </div>
              <div className="lab-option-list" role="radiogroup" aria-label="Studio Lighting">
                {LIGHTING_OPTIONS.map((item) => {
                  const active = config.lighting === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`lab-option-btn${active ? ' is-active' : ''}`}
                      onClick={() => onUpdateConfig({ lighting: item.id })}
                      data-cursor="LIGHT"
                    >
                      <span className="lab-option-btn__row">
                        <span>{item.label}</span>
                        <span className="mono-label lab-option-btn__code">{item.kelvin}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center Interactive Stage — Transparent Window Over Center-Locked 3D Canvas */}
          <div
            className="sculpture-lab-stage"
            data-cursor="ORBIT 360°"
            aria-label="Interactive 3D sculpture inspection viewport — drag horizontally or vertically to rotate"
            {...dragHandlers}
          >
            <span className="sculpture-lab-stage__crosshair sculpture-lab-stage__crosshair--tl" aria-hidden="true">+</span>
            <span className="sculpture-lab-stage__crosshair sculpture-lab-stage__crosshair--tr" aria-hidden="true">+</span>
            <span className="sculpture-lab-stage__crosshair sculpture-lab-stage__crosshair--bl" aria-hidden="true">+</span>
            <span className="sculpture-lab-stage__crosshair sculpture-lab-stage__crosshair--br" aria-hidden="true">+</span>

            <span className="mono-label">
              DRAG DIRECTLY ON PLINTH TO ROTATE · SCROLL TO CONTINUE
            </span>

            <button
              type="button"
              className="utility-chip"
              onClick={resetOrbit}
              data-cursor="RESET"
            >
              Reset Equilibrium
            </button>
          </div>

          {/* Right Perimeter Control Column: Topology, Deformers & Live Telemetry */}
          <div className="sculpture-lab-right">
            <div className="lab-panel">
              <div className="lab-panel__title">
                <span className="mono-label">TOPOLOGY STATE</span>
                <span className="mono-label">MANIFOLD</span>
              </div>
              <div className="lab-option-list" role="radiogroup" aria-label="Topology Preset">
                {TOPOLOGY_OPTIONS.map((item) => {
                  const active = config.topology === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`lab-option-btn${active ? ' is-active' : ''}`}
                      onClick={() => {
                        onUpdateConfig({
                          topology: item.id,
                          explodeManual: item.id === 'deconstructed' ? 0.78 : 0.0,
                          morphIntensity: item.id === 'manifold' ? 0.88 : 0.42,
                        });
                      }}
                      data-cursor="FORM"
                    >
                      <span className="lab-option-btn__row">
                        <span>{item.label}</span>
                        <span className="mono-label lab-option-btn__code">{item.code}</span>
                      </span>
                      <span className="lab-option-btn__spec">{item.formula}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lab-panel">
              <div className="lab-panel__title">
                <span className="mono-label">PARAMETRIC MODULATION</span>
              </div>

              <div className="lab-slider-group">
                <div className="lab-slider-header">
                  <label htmlFor="lab-morph-slider" className="mono-label">
                    Harmonic Morph
                  </label>
                  <span className="mono-value">
                    {Math.round(config.morphIntensity * 100)}%
                  </span>
                </div>
                <input
                  id="lab-morph-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={config.morphIntensity}
                  onChange={(e) =>
                    onUpdateConfig({ morphIntensity: Number(e.target.value) })
                  }
                  className="arch-range"
                />
              </div>

              <div className="lab-slider-group">
                <div className="lab-slider-header">
                  <label htmlFor="lab-explode-slider" className="mono-label">
                    Axial Separation
                  </label>
                  <span className="mono-value">
                    {Math.round(config.explodeManual * 100)}%
                  </span>
                </div>
                <input
                  id="lab-explode-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={config.explodeManual}
                  onChange={(e) =>
                    onUpdateConfig({ explodeManual: Number(e.target.value) })
                  }
                  className="arch-range"
                />
              </div>

              <div className="tweaks-toggle-row" style={{ paddingTop: '12px' }}>
                <span className="mono-label">Elevation Iso-Contours</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.showContours}
                  aria-label="Toggle Elevation Iso-Contours"
                  className={`tweaks-switch${config.showContours ? ' is-on' : ''}`}
                  onClick={() =>
                    onUpdateConfig({ showContours: !config.showContours })
                  }
                />
              </div>
            </div>

            <div className="lab-panel">
              <div className="lab-panel__title">
                <span className="mono-label">LIVE GEOMETRY TELEMETRY</span>
                <span className="mono-value">{telemetry.fps} FPS</span>
              </div>
              <div className="telemetry-grid">
                <div className="telemetry-cell">
                  <span className="mono-label">VERTICES</span>
                  <div className="mono-value">
                    {telemetry.vertexCount.toLocaleString()}
                  </div>
                </div>
                <div className="telemetry-cell">
                  <span className="mono-label">TRIANGLES</span>
                  <div className="mono-value">
                    {telemetry.triangleCount.toLocaleString()}
                  </div>
                </div>
                <div className="telemetry-cell">
                  <span className="mono-label">EULER YAW / PITCH</span>
                  <div className="mono-value">
                    {telemetry.rotY.toFixed(2)} / {telemetry.rotX.toFixed(2)}
                  </div>
                </div>
                <div className="telemetry-cell">
                  <span className="mono-label">LENS FOV</span>
                  <div className="mono-value">{telemetry.fov.toFixed(1)}°</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
