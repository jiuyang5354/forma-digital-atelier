import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useSculptureDrag } from '../hooks/useSculptureDrag';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroSectionProps {
  ready: boolean;
  reducedMotion: boolean;
  onNavigate: (target: string) => void;
  bgWordmarkRef: React.RefObject<HTMLDivElement>;
}

export function HeroSection({
  ready,
  reducedMotion,
  onNavigate,
  bgWordmarkRef,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const fgWordmarkRef = useRef<HTMLDivElement>(null);
  const dragHandlers = useSculptureDrag({ unlimitedYaw: false, sensitivity: 0.0065 });

  useGSAP(
    () => {
      if (reducedMotion) return;

      // Opening Typography Reveal after preloader clears
      if (ready) {
        gsap.fromTo(
          '.hero-reveal-item',
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.09,
            ease: 'expo.out',
          },
        );
      }

      // Interlocking Monumental FORMA Wordmark fades & splits softly as Hero leaves viewport
      if (fgWordmarkRef.current && sectionRef.current) {
        const targets = bgWordmarkRef.current
          ? [bgWordmarkRef.current, fgWordmarkRef.current]
          : [fgWordmarkRef.current];

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65,
          },
        });

        tl.to(
          targets,
          {
            yPercent: -18,
            scale: 1.08,
            opacity: 0,
            ease: 'none',
          },
          0,
        );
      }
    },
    { scope: sectionRef, dependencies: [ready, reducedMotion] },
  );

  return (
    <>
      {/* Layer z-3: Razor-fine Hollow Wireframe Duplicate passes IN FRONT of the 3D sculpture */}
      <div
        ref={fgWordmarkRef}
        className="hero-fg-wordmark-layer"
        aria-hidden="true"
      >
        <span className="hero-wordmark-stroke">FORMA</span>
      </div>

      <section
        id="hero"
        ref={sectionRef}
        className="hero-section"
        aria-label="FORMA Digital Atelier Opening"
      >
        <div className="hero-top-meta">
          <div className="hero-top-meta__left">
            <span className="mono-label">01 / SPATIAL PRACTICE</span>
            <span className="mono-value">ZURICH · TOKYO</span>
          </div>

          <div className="hero-top-meta__center">
            <span className="mono-label">PROCEDURAL MONOLITH NO. 04</span>
            <div className="mono-value">DRAG STAGE TO INSPECT FORM</div>
          </div>

          <div className="hero-top-meta__right">
            <span className="mono-label">EDITION 2026</span>
            <span className="mono-value hero-coords-value">47.37° N · 8.54° E</span>
          </div>
        </div>

        {/* Open central negative-space stage: drag directly rotates the live 3D sculpture */}
        <div
          className="hero-drag-stage"
          data-cursor="DRAG 3D"
          aria-label="Interactive 3D sculpture stage — drag to rotate"
          {...dragHandlers}
        />

        <div className="hero-bottom-bar">
          <div className="hero-thesis">
            <h1 className="hero-thesis__serif">
              <span className="reveal-mask">
                <span className="reveal-mask__inner hero-reveal-item">
                  Digital architecture sculpted in light,
                </span>
              </span>
              <span className="reveal-mask">
                <span className="reveal-mask__inner hero-reveal-item">
                  proportion &amp; real-time matter.
                </span>
              </span>
            </h1>
            <p className="hero-thesis__body">
              FORMA is an independent creative technology atelier crafting
              spatial web exhibitions, procedural Three.js instruments, and
              precision editorial systems for cultural institutions and luxury
              houses.
            </p>
          </div>

          <div className="hero-actions">
            <MagneticButton
              label="Selected Works"
              variant="accent"
              onClick={() => onNavigate('#works')}
              reducedMotion={reducedMotion}
              cursorTag="WORKS"
            />
            <MagneticButton
              label="Sculpture Lab"
              arrow="→"
              onClick={() => onNavigate('#sculpture')}
              reducedMotion={reducedMotion}
              cursorTag="LAB"
            />
          </div>

          <div className="hero-scroll-cue" aria-hidden="true">
            <span className="mono-label">SCROLL</span>
            <div className="hero-scroll-cue__line">
              <div className="hero-scroll-cue__pulse" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
