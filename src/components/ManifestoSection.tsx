import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MANIFESTO_PILLARS } from '../data/studioData';
import { CutoutSentence, type CutoutPiece } from './twentyfirst/CutoutSentence';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MANIFESTO_CUTOUT_SENTENCE =
  'Architecture {stone}carved in {light}sunlight, {bronze}tension & {void}silence.';

const MANIFESTO_CUTOUT_PIECES: CutoutPiece[] = [
  { id: 'stone', word: 'travertine', region: [0.76, 0.34, 0.14, 0.17] },
  { id: 'light', word: 'diurnal shaft', region: [0.43, 0.36, 0.13, 0.16] },
  { id: 'bronze', word: 'bronze frame', region: [0.655, 0.24, 0.085, 0.24] },
  { id: 'void', word: 'quiet void', region: [0.24, 0.4, 0.13, 0.2] },
];

interface ManifestoSectionProps {
  reducedMotion: boolean;
}

export function ManifestoSection({ reducedMotion }: ManifestoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from('.manifesto-line-inner', {
        yPercent: 112,
        opacity: 0,
        duration: 1.0,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '.manifesto-statement',
          start: 'top 80%',
          once: true,
        },
      });

      gsap.from('.manifesto-pillar', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '.manifesto-pillars',
          start: 'top 84%',
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="manifesto-section"
      aria-labelledby="manifesto-heading"
    >
      <div className="container">
        <div className="section-header-bar">
          <div className="section-header-bar__index">
            <span className="section-header-bar__dot" aria-hidden="true" />
            <span className="mono-label">02 / 06</span>
          </div>
          <div className="section-header-bar__title">
            <span className="mono-label">ATELIER MANIFESTO</span>
          </div>
          <div className="section-header-bar__meta">
            <span className="mono-label">ART DIRECTION FIRST</span>
          </div>
        </div>

        <div className="manifesto-lead-grid">
          <div className="manifesto-statement">
            <h2 id="manifesto-heading" className="manifesto-statement__headline">
              <span className="reveal-mask">
                <span className="reveal-mask__inner manifesto-line-inner">
                  Form is not decoration.
                </span>
              </span>
              <span className="reveal-mask">
                <span className="reveal-mask__inner manifesto-line-inner">
                  It is <em>calibrated silence</em>
                </span>
              </span>
              <span className="reveal-mask">
                <span className="reveal-mask__inner manifesto-line-inner">
                  holding spatial tension.
                </span>
              </span>
            </h2>

            <p className="manifesto-statement__sub">
              Most interfaces shout through gradients and excess motion. We
              operate closer to an architectural practice: constructing rigid
              Swiss datum systems where generous negative space, razor
              typography, and physically accurate Three.js sculpture converse on
              equal terms.
            </p>

            <aside className="manifesto-spatial-note" aria-label="Curatorial Note">
              <span className="mono-label">OBSERVATION / 02.1</span>
              <p style={{ fontSize: '14px', color: 'var(--ink-secondary)' }}>
                As the reader descends through this chapter, the focal lens shifts
                from 33mm gallery framing into a 30mm architectural macro study—
                revealing harmonic contour elevation across the living manifold in
                the adjacent gallery bay.
              </p>
              <div className="datum-rule" style={{ marginTop: '8px' }} />
              <span className="mono-label">
                TECHNOLOGY SERVES DESIGN · EVERY MOTION HAS MEANING
              </span>
            </aside>
          </div>
        </div>

        {/* 21st.dev Curatorial Photo Cutout Deconstruction Study */}
        <div className="manifesto-cutout-plate">
          <div className="manifesto-cutout-plate__bar">
            <span className="mono-label">MATERIAL STUDY / 02.2</span>
            <span className="mono-label">
              HOVER LANDED FRAGMENTS TO TRACE ARCHITECTURAL ORIGIN
            </span>
          </div>
          <CutoutSentence
            src={`${import.meta.env.BASE_URL}works/forma_work_01_kineta_pavilion.jpg`}
            alt="Kineta Pavilion travertine limestone and morning light shaft"
            sentence={MANIFESTO_CUTOUT_SENTENCE}
            pieces={MANIFESTO_CUTOUT_PIECES}
            eyebrow="KINETA PAVILION · SPATIAL GRAMMAR"
            reducedMotion={reducedMotion}
          />
        </div>

        <div className="manifesto-pillars">
          {MANIFESTO_PILLARS.map((pillar) => (
            <article key={pillar.index} className="manifesto-pillar">
              <span className="mono-label">{pillar.index}</span>
              <h3 className="manifesto-pillar__title">{pillar.title}</h3>
              <p className="manifesto-pillar__body">{pillar.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
