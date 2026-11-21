import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { PROCESS_PHASES } from '../data/studioData';
import { studioRuntime } from '../state/studioStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ProcessSectionProps {
  reducedMotion: boolean;
}

export function ProcessSection({ reducedMotion }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activePhase, setActivePhase] = useState(0);

  const selectPhase = (idx: number) => {
    setActivePhase(idx);
    studioRuntime.activeProcessPhase = idx;
  };

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      if (progressBarRef.current && !reducedMotion) {
        gsap.to(progressBarRef.current, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.process-timeline',
            start: 'top 65%',
            end: 'bottom 65%',
            scrub: 0.4,
          },
        });
      }

      const items = gsap.utils.toArray<HTMLElement>('.process-phase', sectionRef.current);
      items.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => selectPhase(idx),
          onEnterBack: () => selectPhase(idx),
        });
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const current = PROCESS_PHASES[activePhase] ?? PROCESS_PHASES[0];

  return (
    <section
      id="process"
      ref={sectionRef}
      className="process-section"
      aria-labelledby="process-heading"
    >
      <div className="container">
        <div className="section-header-bar">
          <div className="section-header-bar__index">
            <span className="section-header-bar__dot" aria-hidden="true" />
            <span className="mono-label">05 / 06</span>
          </div>
          <div className="section-header-bar__title">
            <span className="mono-label">CREATIVE METHODOLOGY &amp; AXIAL DECONSTRUCTION</span>
          </div>
          <div className="section-header-bar__meta">
            <span className="mono-label">10-WEEK EXHIBITION CADENCE</span>
          </div>
        </div>

        <div className="process-layout">
          <div className="process-left-sticky">
            <h2 id="process-heading" className="process-headline">
              How form becomes <em>spatial code.</em>
            </h2>

            <p style={{ fontSize: '15px', color: 'var(--ink-secondary)', maxWidth: '42ch' }}>
              Each phase decomposes the studio sculpture along its structural
              axes—separating outer manifold ribbon, fluted monolith core, and
              calibrated datum rings in real time.
            </p>

            {/* Graphic architectural telemetry diagram synced to active phase */}
            <div className="process-diagram-card">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="mono-label">ACTIVE PHASE DIAGRAM</span>
                <span className="mono-value">{current.code}</span>
              </div>

              <div className="process-axis-bars">
                <div className="process-axis-row">
                  <span className="mono-label">AXIAL SPLIT</span>
                  <div className="process-axis-track">
                    <div
                      className="process-axis-fill"
                      style={{ width: `${Math.round(current.sculptureState.explode * 100)}%` }}
                    />
                  </div>
                  <span className="mono-value" style={{ textAlign: 'right' }}>
                    {Math.round(current.sculptureState.explode * 100)}%
                  </span>
                </div>

                <div className="process-axis-row">
                  <span className="mono-label">ISO CONTOUR</span>
                  <div className="process-axis-track">
                    <div
                      className="process-axis-fill"
                      style={{ width: `${Math.round(current.sculptureState.contour * 100)}%` }}
                    />
                  </div>
                  <span className="mono-value" style={{ textAlign: 'right' }}>
                    {Math.round(current.sculptureState.contour * 100)}%
                  </span>
                </div>

                <div className="process-axis-row">
                  <span className="mono-label">TORSION</span>
                  <div className="process-axis-track">
                    <div
                      className="process-axis-fill"
                      style={{ width: `${Math.round(current.sculptureState.twist * 100)}%` }}
                    />
                  </div>
                  <span className="mono-value" style={{ textAlign: 'right' }}>
                    {Math.round(current.sculptureState.twist * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="process-timeline">
            <div
              ref={progressBarRef}
              className="process-timeline__progress"
              aria-hidden="true"
            />

            {PROCESS_PHASES.map((phase, idx) => {
              const isActive = activePhase === idx;
              return (
                <article
                  key={phase.index}
                  className={`process-phase${isActive ? ' is-active' : ''}`}
                  onClick={() => selectPhase(idx)}
                  onMouseEnter={() => selectPhase(idx)}
                  data-cursor={`PHASE ${phase.index}`}
                >
                  <span className="process-phase__tick" aria-hidden="true" />
                  <div className="process-phase__head">
                    <span className="mono-label">{phase.code}</span>
                    <span className="mono-value">{phase.duration}</span>
                  </div>
                  <h3 className="process-phase__title">{phase.title}</h3>
                  <p className="process-phase__subtitle">{phase.subtitle}</p>
                  <p className="process-phase__desc">{phase.description}</p>
                  <ul className="process-phase__outputs">
                    {phase.outputs.map((out) => (
                      <li key={out}>{out}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
